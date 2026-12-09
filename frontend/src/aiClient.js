import * as ort from 'onnxruntime-web/wasm';

const LIVE_API = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

ort.env.wasm.wasmPaths = '/ort/';
ort.env.wasm.numThreads = 1;

const GUIDES = {
  plastic: {
    recyclable: 'Umumnya dapat didaur ulang, bergantung jenis resin dan fasilitas lokal.',
    steps: [
      'Kosongkan sisa isi.',
      'Bilas dan keringkan bila memungkinkan.',
      'Pisahkan tutup/komponen jika diminta fasilitas daur ulang.',
    ],
    destination: 'Bank sampah atau drop point yang menerima plastik.',
  },
  paper: {
    recyclable: 'Kertas bersih dan kering umumnya dapat didaur ulang.',
    steps: [
      'Pastikan kertas tidak berminyak atau basah.',
      'Lepaskan plastik, selotip, atau laminasi jika mudah.',
      'Lipat dan simpan dalam keadaan kering.',
    ],
    destination: 'Bank sampah/kolektor kertas.',
  },
  cardboard: {
    recyclable: 'Kardus bersih dan kering umumnya dapat didaur ulang.',
    steps: [
      'Kosongkan isi kardus.',
      'Lipat agar hemat tempat.',
      'Pisahkan bagian yang terkena minyak atau bahan makanan.',
    ],
    destination: 'Bank sampah/kolektor kardus.',
  },
  glass: {
    recyclable: 'Wadah kaca sering dapat didaur ulang, tetapi penerimaan berbeda antar fasilitas.',
    steps: [
      'Kosongkan dan bilas wadah.',
      'Tangani pecahan dengan hati-hati dan bungkus aman.',
      'Jangan campur kaca khusus seperti cermin/lampu tanpa konfirmasi.',
    ],
    destination: 'Drop point yang menerima kaca.',
  },
  aluminum: {
    recyclable: 'Kaleng aluminium umumnya bernilai daur ulang.',
    steps: [
      'Kosongkan dan bilas kaleng.',
      'Keringkan lalu pipihkan jika aman dan diperbolehkan.',
    ],
    destination: 'Bank sampah/logam.',
  },
  steel: {
    recyclable: 'Kaleng baja umumnya dapat dikumpulkan sebagai logam.',
    steps: [
      'Kosongkan dan bilas.',
      'Pastikan tepi tajam tidak membahayakan.',
    ],
    destination: 'Bank sampah/logam.',
  },
  food: {
    recyclable: 'Sisa makanan dapat dikelola sebagai sampah organik/kompos jika fasilitas tersedia.',
    steps: [
      'Pisahkan dari kemasan dan material anorganik.',
      'Tiriskan cairan berlebih.',
      'Masukkan ke wadah organik/komposter.',
    ],
    destination: 'Komposter atau pengelola sampah organik.',
  },
  coffee: {
    recyclable: 'Ampas kopi dapat dimanfaatkan sebagai bahan kompos jika dikelola dengan benar.',
    steps: [
      'Pisahkan ampas dari kemasan/sachet.',
      'Campurkan dengan bahan organik kering saat pengomposan.',
    ],
    destination: 'Komposter.',
  },
  tea: {
    recyclable: 'Isi teh dapat dikomposkan; kantong teh perlu diperiksa karena sebagian mengandung plastik.',
    steps: [
      'Pisahkan ampas teh.',
      'Periksa bahan kantong teh sebelum dikomposkan.',
    ],
    destination: 'Komposter untuk bahan yang sesuai.',
  },
  clothing: {
    recyclable: 'Tekstil layak pakai lebih baik digunakan ulang atau disumbangkan.',
    steps: [
      'Pastikan pakaian bersih dan kering.',
      'Pilah yang masih layak pakai dan yang sudah rusak.',
      'Cari program donasi atau daur ulang tekstil.',
    ],
    destination: 'Donasi atau drop point tekstil.',
  },
  shoes: {
    recyclable: 'Sepatu layak pakai dapat digunakan ulang; opsi daur ulang bergantung program lokal.',
    steps: [
      'Bersihkan dan keringkan.',
      'Pisahkan sepatu layak pakai untuk donasi.',
      'Cari program pengumpulan sepatu/tekstil.',
    ],
    destination: 'Donasi atau program pengumpulan khusus.',
  },
  styrofoam: {
    recyclable: 'Styrofoam tidak diterima semua fasilitas daur ulang.',
    steps: [
      'Pastikan bersih dari sisa makanan.',
      'Cek apakah bank sampah setempat menerima EPS/styrofoam.',
      'Jika tidak diterima, ikuti aturan residu daerah.',
    ],
    destination: 'Fasilitas khusus EPS jika tersedia.',
  },
  aerosol: {
    recyclable: 'Kaleng aerosol dapat bertekanan dan perlu penanganan khusus.',
    steps: [
      'Jangan dibakar, ditusuk, atau dipipihkan.',
      'Jangan dibuang saat masih berisi/bertekanan.',
      'Tanyakan prosedur penerimaan ke pengelola limbah setempat.',
    ],
    destination: 'Fasilitas yang menerima kemasan aerosol.',
  },
};

function guideFor(label) {
  const s = String(label || '').toLowerCase();
  const key = Object.keys(GUIDES).find((k) => s.includes(k));
  return (
    GUIDES[key] || {
      recyclable: 'Status daur ulang bergantung pada material dan fasilitas setempat.',
      steps: [
        'Periksa kondisi dan kebersihan barang.',
        'Pisahkan dari jenis sampah lain.',
        'Konfirmasi penerimaan kepada bank sampah/pengelola lokal.',
      ],
      destination: 'Bank sampah atau fasilitas pemilahan setempat.',
    }
  );
}

let modelPromise = null;

export function ensureBrowserModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const [labelsResp, session] = await Promise.all([
        fetch('/models/labels.json'),
        ort.InferenceSession.create('/models/greesight_model.onnx', {
          executionProviders: ['wasm'],
        }),
      ]);

      if (!labelsResp.ok) {
        throw new Error(`Gagal memuat labels.json (HTTP ${labelsResp.status})`);
      }

      const labels = await labelsResp.json();
      if (!Array.isArray(labels) || labels.length === 0) {
        throw new Error('Format labels.json tidak valid.');
      }

      return { session, labels };
    })().catch((err) => {
      modelPromise = null;
      throw err;
    });
  }
  return modelPromise;
}

async function imageFileToRgbFloat32(file) {
  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 224;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Browser tidak mendukung Canvas 2D.');
  }

  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    try {
      ctx.drawImage(bitmap, 0, 0, 224, 224);
    } finally {
      bitmap.close();
    }
  } else {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Gambar gagal dimuat di browser.'));
        el.src = url;
      });
      ctx.drawImage(img, 0, 0, 224, 224);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const { data: rgba } = ctx.getImageData(0, 0, 224, 224);
  const rgb = new Float32Array(224 * 224 * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    rgb[j] = rgba[i];
    rgb[j + 1] = rgba[i + 1];
    rgb[j + 2] = rgba[i + 2];
  }
  return rgb;
}

export async function checkApiHealth() {
  if (LIVE_API) {
    try {
      const r = await fetch(`${LIVE_API}/health`);
      const d = await r.json();
      return d.model_loaded ? 'ready' : 'no-model';
    } catch {
      return 'offline';
    }
  }

  try {
    const [labelsHead, modelHead] = await Promise.all([
      fetch('/models/labels.json', { method: 'HEAD' }),
      fetch('/models/greesight_model.onnx', { method: 'HEAD' }),
    ]);
    if (!labelsHead.ok || !modelHead.ok) {
      return 'no-model';
    }
    return 'ready';
  } catch {
    return 'offline';
  }
}

export async function predictImage(file) {
  if (LIVE_API) {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch(`${LIVE_API}/predict`, { method: 'POST', body: fd });
      const data = await r.json();
      if (!r.ok) {
        throw new Error(data.detail || 'Prediksi gagal.');
      }
      return data;
    } catch (e) {
      if (e.message && e.message.includes('fetch')) {
        throw new Error('Backend AI belum aktif. Jalankan FastAPI pada port 8000.');
      }
      throw e;
    }
  }

  const { session, labels } = await ensureBrowserModel();
  const rgb = await imageFileToRgbFloat32(file);
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];
  const tensor = new ort.Tensor('float32', rgb, [1, 224, 224, 3]);
  const outputs = await session.run({ [inputName]: tensor });
  const probs = outputs[outputName].data;

  const ranked = Array.from(probs, (confidence, idx) => ({
    label: labels[idx],
    confidence: Number(confidence),
  }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  const top = ranked[0];
  return {
    predicted_class: top.label,
    confidence: top.confidence,
    predictions: ranked,
    guide: guideFor(top.label),
  };
}

export async function fetchModelPerformance() {
  if (LIVE_API) {
    try {
      const r = await fetch(`${LIVE_API}/model-performance`);
      if (!r.ok) {
        throw new Error('Gagal memuat data evaluasi.');
      }
      return await r.json();
    } catch (e) {
      if (e.message && e.message.includes('fetch')) {
        throw new Error('Backend FastAPI belum aktif. Jalankan server pada port 8000.');
      }
      throw e;
    }
  }

  const r = await fetch('/api-static/model-performance.json');
  if (!r.ok) {
    throw new Error(`Gagal memuat data evaluasi (HTTP ${r.status}).`);
  }
  return await r.json();
}

export function getEvalImageUrl(filename) {
  if (LIVE_API) {
    return `${LIVE_API}/model-performance/image/${filename}`;
  }
  return `/api-static/evaluation/${filename}`;
}
