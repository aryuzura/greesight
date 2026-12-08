from pathlib import Path
import json, io, csv
import numpy as np
from PIL import Image
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

BASE = Path(__file__).resolve().parent
MODEL_PATH = BASE / 'greesight_model.keras'
LABELS_PATH = BASE / 'labels.json'
app = FastAPI(title='GreeSight AI API', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
model = None
labels = []
load_error = None
try:
    import tensorflow as tf
    if MODEL_PATH.exists() and LABELS_PATH.exists():
        model = tf.keras.models.load_model(MODEL_PATH)
        labels = json.loads(LABELS_PATH.read_text(encoding='utf-8'))
    else:
        load_error = 'Model belum tersedia. Jalankan notebook CRISP-DM dan salin model serta labels ke folder backend.'
except Exception as exc:
    load_error = str(exc)

GUIDES = {
 'plastic': {'recyclable':'Umumnya dapat didaur ulang, bergantung jenis resin dan fasilitas lokal.','steps':['Kosongkan sisa isi.','Bilas dan keringkan bila memungkinkan.','Pisahkan tutup/komponen jika diminta fasilitas daur ulang.'],'destination':'Bank sampah atau drop point yang menerima plastik.'},
 'paper': {'recyclable':'Kertas bersih dan kering umumnya dapat didaur ulang.','steps':['Pastikan kertas tidak berminyak atau basah.','Lepaskan plastik, selotip, atau laminasi jika mudah.','Lipat dan simpan dalam keadaan kering.'],'destination':'Bank sampah/kolektor kertas.'},
 'cardboard': {'recyclable':'Kardus bersih dan kering umumnya dapat didaur ulang.','steps':['Kosongkan isi kardus.','Lipat agar hemat tempat.','Pisahkan bagian yang terkena minyak atau bahan makanan.'],'destination':'Bank sampah/kolektor kardus.'},
 'glass': {'recyclable':'Wadah kaca sering dapat didaur ulang, tetapi penerimaan berbeda antar fasilitas.','steps':['Kosongkan dan bilas wadah.','Tangani pecahan dengan hati-hati dan bungkus aman.','Jangan campur kaca khusus seperti cermin/lampu tanpa konfirmasi.'],'destination':'Drop point yang menerima kaca.'},
 'aluminum': {'recyclable':'Kaleng aluminium umumnya bernilai daur ulang.','steps':['Kosongkan dan bilas kaleng.','Keringkan lalu pipihkan jika aman dan diperbolehkan.'],'destination':'Bank sampah/logam.'},
 'steel': {'recyclable':'Kaleng baja umumnya dapat dikumpulkan sebagai logam.','steps':['Kosongkan dan bilas.','Pastikan tepi tajam tidak membahayakan.'],'destination':'Bank sampah/logam.'},
 'food': {'recyclable':'Sisa makanan dapat dikelola sebagai sampah organik/kompos jika fasilitas tersedia.','steps':['Pisahkan dari kemasan dan material anorganik.','Tiriskan cairan berlebih.','Masukkan ke wadah organik/komposter.'],'destination':'Komposter atau pengelola sampah organik.'},
 'coffee': {'recyclable':'Ampas kopi dapat dimanfaatkan sebagai bahan kompos jika dikelola dengan benar.','steps':['Pisahkan ampas dari kemasan/sachet.','Campurkan dengan bahan organik kering saat pengomposan.'],'destination':'Komposter.'},
 'tea': {'recyclable':'Isi teh dapat dikomposkan; kantong teh perlu diperiksa karena sebagian mengandung plastik.','steps':['Pisahkan ampas teh.','Periksa bahan kantong teh sebelum dikomposkan.'],'destination':'Komposter untuk bahan yang sesuai.'},
 'clothing': {'recyclable':'Tekstil layak pakai lebih baik digunakan ulang atau disumbangkan.','steps':['Pastikan pakaian bersih dan kering.','Pilah yang masih layak pakai dan yang sudah rusak.','Cari program donasi atau daur ulang tekstil.'],'destination':'Donasi atau drop point tekstil.'},
 'shoes': {'recyclable':'Sepatu layak pakai dapat digunakan ulang; opsi daur ulang bergantung program lokal.','steps':['Bersihkan dan keringkan.','Pisahkan sepatu layak pakai untuk donasi.','Cari program pengumpulan sepatu/tekstil.'],'destination':'Donasi atau program pengumpulan khusus.'},
 'styrofoam': {'recyclable':'Styrofoam tidak diterima semua fasilitas daur ulang.','steps':['Pastikan bersih dari sisa makanan.','Cek apakah bank sampah setempat menerima EPS/styrofoam.','Jika tidak diterima, ikuti aturan residu daerah.'],'destination':'Fasilitas khusus EPS jika tersedia.'},
 'aerosol': {'recyclable':'Kaleng aerosol dapat bertekanan dan perlu penanganan khusus.','steps':['Jangan dibakar, ditusuk, atau dipipihkan.','Jangan dibuang saat masih berisi/bertekanan.','Tanyakan prosedur penerimaan ke pengelola limbah setempat.'],'destination':'Fasilitas yang menerima kemasan aerosol.'},
}
def guide_for(label):
    s=label.lower()
    key=next((k for k in GUIDES if k in s), None)
    return GUIDES.get(key, {'recyclable':'Status daur ulang bergantung pada material dan fasilitas setempat.','steps':['Periksa kondisi dan kebersihan barang.','Pisahkan dari jenis sampah lain.','Konfirmasi penerimaan kepada bank sampah/pengelola lokal.'],'destination':'Bank sampah atau fasilitas pemilahan setempat.'})

@app.get('/health')
def health():
    return {'status':'ok','model_loaded':model is not None,'classes':len(labels),'error':load_error}

@app.post('/predict')
async def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(status_code=503, detail=load_error or 'Model belum dimuat.')
    if file.content_type and not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail='File harus berupa gambar.')
    try:
        raw = await file.read()
        image = Image.open(io.BytesIO(raw)).convert('RGB').resize((224,224))
        arr = np.asarray(image,dtype=np.float32)[None,...]
        probs = model.predict(arr,verbose=0)[0]
        ids = np.argsort(probs)[::-1][:3]
        predictions=[{'label':labels[int(i)],'confidence':float(probs[i])} for i in ids]
        top=predictions[0]
        return {'predicted_class':top['label'],'confidence':top['confidence'],'predictions':predictions,'guide':guide_for(top['label'])}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f'Gambar tidak dapat diproses: {exc}')

# === EVALUASI & PERFORMA MODEL (DATA AKTUAL COLAB) ===
EVAL_DIR = BASE / 'evaluation'
ALLOWED_EVAL_IMAGES = {
    'confusion_matrix.png',
    'misclassified_examples.png',
    'learning_curves.png',
    'per_class_metrics.png',
}

def _find_eval_file(filename: str):
    for folder in (EVAL_DIR, BASE):
        candidate = folder / filename
        if candidate.exists() and candidate.is_file():
            return candidate
    return None

def _read_csv_rows(path: Path):
    with path.open('r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

@app.get('/model-performance')
def model_performance():
    meta_path = _find_eval_file('model_metadata.json')
    hist_path = _find_eval_file('training_history.csv')
    rep_path = _find_eval_file('classification_report.csv')
    ctx_path = _find_eval_file('context_evaluation.csv')

    missing = []
    if not meta_path: missing.append('model_metadata.json')
    if not hist_path: missing.append('training_history.csv')
    if not rep_path: missing.append('classification_report.csv')
    if not ctx_path: missing.append('context_evaluation.csv')

    metadata = json.loads(meta_path.read_text(encoding='utf-8')) if meta_path else None

    history = []
    if hist_path:
        for row in _read_csv_rows(hist_path):
            try:
                history.append({
                    'epoch': int(float(row.get('epoch', 0))),
                    'accuracy': round(float(row.get('accuracy', 0)) * 100, 2),
                    'val_accuracy': round(float(row.get('val_accuracy', 0)) * 100, 2),
                    'loss': round(float(row.get('loss', 0)), 4),
                    'val_loss': round(float(row.get('val_loss', 0)), 4),
                    'learning_rate': float(row.get('learning_rate', 0)) if row.get('learning_rate') else None,
                })
            except Exception:
                continue

    per_class = []
    if rep_path:
        skip_keys = {'accuracy', 'macro avg', 'weighted avg', ''}
        with rep_path.open('r', encoding='utf-8-sig', newline='') as f:
            reader = csv.reader(f)
            next(reader, [])
            for r in reader:
                if not r or r[0].strip().lower() in skip_keys:
                    continue
                try:
                    per_class.append({
                        'label': r[0].strip(),
                        'precision': round(float(r[1]) * 100, 2),
                        'recall': round(float(r[2]) * 100, 2),
                        'f1': round(float(r[3]) * 100, 2),
                        'support': int(float(r[4])),
                    })
                except Exception:
                    continue

    context_eval = []
    if ctx_path:
        for row in _read_csv_rows(ctx_path):
            try:
                ctx_name = row.get('context', '').strip()
                acc_val = float(row.get('accuracy', 0))
                context_eval.append({
                    'context': ctx_name,
                    'label': 'Studio (default)' if ctx_name == 'default' else 'Lapangan (real_world)' if ctx_name == 'real_world' else ctx_name,
                    'accuracy': round(acc_val * 100, 2),
                })
            except Exception:
                continue

    images = {name: (_find_eval_file(name) is not None) for name in sorted(ALLOWED_EVAL_IMAGES)}
    has_any = any([metadata, history, per_class, context_eval, any(images.values())])

    return {
        'available': has_any,
        'missing_files': missing,
        'metadata': metadata,
        'history': history,
        'per_class': per_class,
        'context_evaluation': context_eval,
        'images': images,
    }

@app.get('/model-performance/image/{filename}')
def model_performance_image(filename: str):
    if filename not in ALLOWED_EVAL_IMAGES:
        raise HTTPException(status_code=404, detail='File gambar tidak diizinkan.')
    path = _find_eval_file(filename)
    if not path:
        raise HTTPException(status_code=404, detail=f'{filename} belum tersedia di folder backend/evaluation/.')
    return FileResponse(path, media_type='image/png')