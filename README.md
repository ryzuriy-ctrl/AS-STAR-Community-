# AS-STAR Community + ASTRA AI

Website ini sekarang memiliki chatbot **ASTRA AI** yang menggunakan OpenAI API melalui backend Node.js.

## Menjalankan di komputer

1. Pasang Node.js versi 20 atau lebih baru.
2. Ekstrak ZIP ini, lalu buka terminal di folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `OPENAI_API_KEY` di file `.env` dengan API key milik admin.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

**Jangan pernah** memasukkan API key ke `index.html`, `script.js`, atau repositori GitHub. File `.env` sudah masuk `.gitignore`.

## Deploy

Website statis GitHub Pages saja tidak dapat menjalankan backend Node.js. Deploy seluruh folder proyek ke layanan yang mendukung Node.js (misalnya Render, Railway, atau VPS), lalu atur environment variables pada dashboard hosting:

- `OPENAI_API_KEY`: API key OpenAI (rahasia).
- `OPENAI_MODEL`: opsional, default `gpt-4.1-mini`.
- `PORT`: biasanya diatur otomatis oleh hosting.

Jangan unggah file `.env` ke GitHub. Jika memakai GitHub Pages untuk frontend, backend harus tetap di-host terpisah dan URL endpoint frontend perlu disesuaikan.

## Keamanan yang diterapkan

- API key hanya dibaca dari environment server.
- Validasi ukuran dan format input.
- Pembatasan 12 permintaan per menit per IP pada endpoint chat.
- Helmet security headers dan JSON body limit.
- Pesan tidak disimpan di database oleh aplikasi ini.
- Riwayat chat hanya disimpan sementara di browser selama halaman terbuka.

## Catatan biaya

Penggunaan API dapat dikenakan biaya sesuai model dan pemakaian akun API. Atur batas penggunaan dan pantau pemakaian pada dashboard penyedia API.
