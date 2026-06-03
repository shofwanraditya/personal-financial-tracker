# AI Personal Finance Tracker

Aplikasi web full-stack untuk mencatat pemasukan dan pengeluaran pribadi, membaca pola keuangan, membuat budget bulanan, serta memberi insight sederhana berbasis machine learning.

## Tech Stack

- Frontend: React + Vite
- Styling: Tailwind CSS
- Backend: FastAPI
- Database: SQLite
- AI / ML: scikit-learn
- Chart: Recharts
- Export: CSV dan PDF

## Struktur Folder

```text
AI Personal Finance Tracker/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── ai.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   ├── Dockerfile
│   └── requirements.txt
├── database/
│   ├── dummy_transactions.csv
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Fitur

- Dashboard saldo, pemasukan, pengeluaran, sisa budget, dan rasio pengeluaran.
- CRUD transaksi pemasukan dan pengeluaran.
- Kategori transaksi: makanan, transportasi, hiburan, pendidikan, tagihan, kesehatan, belanja, investasi, gaji, freelance, lainnya.
- Grafik pemasukan vs pengeluaran bulanan, pie chart kategori, dan line chart saldo.
- Budget bulanan dan batas budget per kategori.
- Warning ketika budget mendekati atau melewati batas.
- Insight pengeluaran dan rekomendasi penghematan.
- Prediksi saldo akhir bulan memakai Linear Regression dari scikit-learn.
- Export transaksi ke CSV dan laporan bulanan ke PDF.

## Cara Menjalankan Backend

Masuk ke folder backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Backend berjalan di:

```text
http://localhost:8000
```

Alternatif di Windows setelah dependency terpasang:

```powershell
.\start_backend.bat
```

Dokumentasi API FastAPI:

```text
http://localhost:8000/docs
```

## Cara Menjalankan Frontend

Buka terminal baru, lalu masuk ke folder frontend:

```powershell
cd frontend
npm install
npm run dev
```

Frontend berjalan di:

```text
http://localhost:5173
```

Alternatif di Windows:

```powershell
.\start_frontend.bat
```

Jika backend berjalan di alamat lain, buat file `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Menjalankan Dengan Docker

```powershell
docker compose up --build
```

Alamat aplikasi:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

## Data Dummy

Jalankan seed:

```powershell
cd backend
python -m app.seed
```

Script seed membuat transaksi beberapa bulan terakhir dan budget bulan berjalan. File contoh CSV juga tersedia di `database/dummy_transactions.csv`.

## Endpoint API Utama

- `GET /api/transactions`
- `POST /api/transactions`
- `PUT /api/transactions/{id}`
- `DELETE /api/transactions/{id}`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/charts`
- `GET /api/budget`
- `PUT /api/budget`
- `GET /api/budget/warnings`
- `GET /api/analytics/insights`
- `GET /api/analytics/prediction`
- `GET /api/export/transactions.csv`
- `GET /api/export/report.pdf`

## Catatan Untuk Mahasiswa

Bagian AI dibuat sederhana agar mudah dipahami:

- Insight kategori dihitung dari perbandingan bulan ini dengan bulan sebelumnya.
- Prediksi saldo akhir bulan memakai regresi linear dari histori saldo harian.
- Rekomendasi penghematan diambil dari kategori pengeluaran terbesar.

Pendekatan ini cukup ringan untuk dipelajari, tetapi tetap menunjukkan alur aplikasi AI end-to-end: data transaksi, analisis, model sederhana, lalu rekomendasi untuk user.
