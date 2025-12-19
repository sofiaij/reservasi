# Panduan Setup Google OAuth - Step by Step

Panduan lengkap untuk setup Google OAuth agar fitur Login/Daftar dengan Google berfungsi.

## 📋 Prerequisites
- Akun Google (Gmail)
- Browser (Chrome/Firefox/Edge)

---

## 🚀 Langkah 1: Buka Google Cloud Console

1. Buka browser dan kunjungi: **https://console.cloud.google.com/**
2. Login dengan akun Google Anda
3. Jika ini pertama kali, terima Terms of Service

---

## 🆕 Langkah 2: Buat Project Baru

1. Di bagian atas halaman, klik dropdown **"Select a project"** (atau "Pilih project")
2. Klik **"New Project"** (atau "Project Baru")
3. Isi form:
   - **Project name**: `RSIA Galeri Candra` (atau nama lain)
   - **Organization**: (biarkan default)
   - **Location**: (biarkan default)
4. Klik **"Create"** (atau "Buat")
5. Tunggu beberapa detik sampai project dibuat
6. Pilih project yang baru dibuat dari dropdown

---

## 🔌 Langkah 3: Enable Google Identity Services API

1. Di menu kiri, klik **"APIs & Services"** > **"Library"**
   (atau langsung: https://console.cloud.google.com/apis/library)
2. Di search box, ketik: **"Google Identity Services API"**
3. Klik hasil yang muncul
4. Klik tombol **"Enable"** (atau "Aktifkan")
5. Tunggu sampai muncul pesan "API enabled"

---

## ⚙️ Langkah 4: Configure OAuth Consent Screen

1. Di menu kiri, klik **"APIs & Services"** > **"OAuth consent screen"**
   (atau langsung: https://console.cloud.google.com/apis/credentials/consent)
2. Pilih **"External"** (untuk testing/personal use)
3. Klik **"Create"**
4. Isi form **"App information"**:
   - **App name**: `RSIA Galeri Candra` (atau nama lain)
   - **User support email**: pilih email Anda dari dropdown
   - **App logo**: (opsional, skip dulu)
   - **App domain**: (skip dulu)
   - **Application home page**: `http://localhost:5173`
   - **Application privacy policy link**: (skip dulu)
   - **Application terms of service link**: (skip dulu)
   - **Authorized domains**: (skip dulu)
   - **Developer contact information**: isi email Anda
5. Klik **"Save and Continue"**
6. Di halaman **"Scopes"**, klik **"Save and Continue"** (biarkan default)
7. Di halaman **"Test users"** (jika muncul), klik **"Save and Continue"**
8. Di halaman **"Summary"**, klik **"Back to Dashboard"**

---

## 🔑 Langkah 5: Buat OAuth 2.0 Client ID

1. Di menu kiri, klik **"APIs & Services"** > **"Credentials"**
   (atau langsung: https://console.cloud.google.com/apis/credentials)
2. Klik tombol **"+ CREATE CREDENTIALS"** di bagian atas
3. Pilih **"OAuth client ID"**
4. Jika muncul popup "OAuth consent screen", klik **"Configure consent screen"** dan ikuti Langkah 4 di atas
5. Setelah kembali ke halaman Create OAuth client ID, isi form:
   - **Application type**: pilih **"Web application"**
   - **Name**: `RSIA Galeri Candra Dev` (atau nama lain)
   - **Authorized JavaScript origins**: 
     - Klik **"+ ADD URI"**
     - Masukkan: `http://localhost:5173`
     - Klik **"Add"**
   - **Authorized redirect URIs**:
     - Klik **"+ ADD URI"**
     - Masukkan: `http://localhost:5173`
     - Klik **"Add"**
6. Klik **"Create"**
7. **PENTING**: Copy **Client ID** yang muncul (format: `123456789-abcdefg.apps.googleusercontent.com`)
   - Jangan tutup popup dulu sampai Anda copy Client ID-nya!
   - Client ID ini akan digunakan di file `.env`

---

## 📝 Langkah 6: Buat File .env

1. Buka folder project: `d:\rsia-galeri-candra\`
2. Buat file baru bernama `.env` (tanpa ekstensi)
   - **Catatan**: Jika tidak bisa membuat file `.env`, buat file `env.txt` lalu rename menjadi `.env`
3. Buka file `.env` dengan text editor (Notepad, VS Code, dll)
4. Copy-paste kode berikut:
   ```
   VITE_GOOGLE_CLIENT_ID=PASTE_CLIENT_ID_ANDA_DISINI
   ```
5. Ganti `PASTE_CLIENT_ID_ANDA_DISINI` dengan Client ID yang Anda copy di Langkah 5
   - Contoh: `VITE_GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com`
6. Simpan file

---

## 🔄 Langkah 7: Restart Dev Server

1. Di terminal/command prompt, stop dev server:
   - Tekan **Ctrl + C**
2. Jalankan lagi dev server:
   ```bash
   npm run dev
   ```

---

## ✅ Langkah 8: Test Fitur Google OAuth

1. Buka browser dan kunjungi: `http://localhost:5173`
2. Klik tombol **"Masuk"** atau **"Daftar"**
3. Klik tombol **"Masuk dengan Google"** atau **"Daftar dengan Google"**
4. Popup Google akan muncul
5. Pilih akun Google Anda
6. Klik **"Allow"** atau **"Izinkan"** untuk memberikan akses
7. Setelah berhasil, akan muncul alert dengan data user (email, nama)

---

## 🐛 Troubleshooting

### Problem: Popup Google tidak muncul
**Solusi:**
- Pastikan Client ID sudah benar di file `.env`
- Pastikan sudah restart dev server setelah membuat `.env`
- Cek browser console (F12) untuk melihat error
- Pastikan `http://localhost:5173` sudah ditambahkan di Authorized JavaScript origins

### Problem: Error "redirect_uri_mismatch"
**Solusi:**
- Pastikan `http://localhost:5173` sudah ditambahkan di:
  - Authorized JavaScript origins
  - Authorized redirect URIs
- Pastikan tidak ada spasi atau typo
- Pastikan menggunakan `http://` bukan `https://`

### Problem: Error "access_denied"
**Solusi:**
- Pastikan OAuth consent screen sudah dikonfigurasi
- Jika menggunakan "External" user type, pastikan email Anda sudah ditambahkan di "Test users"

### Problem: File .env tidak terbaca
**Solusi:**
- Pastikan file bernama `.env` (bukan `.env.txt` atau `env.txt`)
- Pastikan file berada di root project (folder `d:\rsia-galeri-candra\`)
- Pastikan sudah restart dev server setelah membuat `.env`

---

## 📞 Butuh Bantuan?

Jika masih ada masalah:
1. Cek browser console (F12) untuk melihat error
2. Pastikan semua langkah sudah diikuti dengan benar
3. Pastikan Client ID sudah benar di file `.env`

---

## 🎉 Selesai!

Setelah setup selesai, fitur Login/Daftar dengan Google akan berfungsi dengan baik!

