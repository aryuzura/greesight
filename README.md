# GreeSight — Deep Learning + Mobile-first Web App

Project berisi notebook CRISP-DM, model klasifikasi 30 kategori sampah (MobileNetV2), backend FastAPI opsional, dan frontend React/Vite.

- **Live Website (100% Gratis — Vercel):** https://greesight.vercel.app

## Arsitektur Produksi (Zero-Cost Client-Side AI + Static Evaluation)

Agar dapat berjalan **100% gratis tanpa server backend berbayar dan tanpa cold start**:
- **AI Waste Scanner:** Model MobileNetV2 (`greesight_model.keras`) dikonversi menjadi ONNX inference-only (`frontend/public/models/greesight_model.onnx`) dan dijalankan langsung di browser menggunakan `onnxruntime-web` (WASM single-thread).
- **Performa Model:** Ringkasan metrik evaluasi (`frontend/public/api-static/model-performance.json`) dan 4 grafik evaluasi (`frontend/public/api-static/evaluation/*.png`) diekspor dari `backend/evaluation/`.
- **Mode Backend Live (Opsional):** Jika environment variable `VITE_API_URL` diisi, frontend otomatis memanggil API FastAPI (`backend/main.py`).

## Memperbarui Aset Web Setelah Training Ulang

Jika `greesight_model.keras` atau file di `backend/evaluation/` diperbarui:

```bash
python backend/export_web_assets.py
cd frontend
npm run build
```

## Menjalankan Secara Lokal

### Frontend (sudah termasuk ONNX & evaluasi statis)
```bash
cd frontend
npm install
npm run dev
```

### Backend FastAPI (Opsional)
Salin `greesight_model.keras` dan `labels.json` ke folder `backend/`, lalu:
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Atau gunakan `Dockerfile` di root repo untuk deploy backend live ke platform container (mis. Hugging Face Spaces / Google Cloud Run) dan hubungkan lewat `VITE_API_URL` di Vercel.
