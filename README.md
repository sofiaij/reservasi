# RSIA Galeri Candra - Sistem Reservasi Dokter

Aplikasi web untuk reservasi dokter di RSIA Galeri Candra Malang.

## Fitur

- Pencarian dokter berdasarkan keluhan
- Detail dokter lengkap
- Login dan Daftar akun
- Login/Daftar dengan Google OAuth

## Setup Google OAuth

Untuk mengaktifkan fitur **Login/Daftar dengan Google**:

### Langkah 1: Buat Google Client ID

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. **Buat project baru** atau pilih project yang ada
3. **Enable API**:
   - Buka menu "APIs & Services" > "Library"
   - Cari "Google Identity Services API"
   - Klik "Enable"
4. **Buat OAuth 2.0 Client ID**:
   - Buka "APIs & Services" > "Credentials"
   - Klik "Create Credentials" > "OAuth client ID"
   - Jika diminta, pilih "Configure consent screen" terlebih dahulu:
     - User Type: **External** (untuk testing)
     - App name: isi nama aplikasi (misal: "RSIA Galeri Candra")
     - User support email: pilih email Anda
     - Developer contact: isi email Anda
     - Klik "Save and Continue" sampai selesai
   - Kembali ke "Credentials" > "Create Credentials" > "OAuth client ID"
   - Application type: **Web application**
   - Name: isi nama (misal: "RSIA Galeri Candra Dev")
   - **Authorized JavaScript origins**: tambahkan `http://localhost:5173`
   - **Authorized redirect URIs**: tambahkan `http://localhost:5173`
   - Klik "Create"
5. **Copy Client ID** yang muncul (format: `123456789-abcdefg.apps.googleusercontent.com`)

### Langkah 2: Setup di Project

1. **Copy file template**:
   ```bash
   copy .env.example .env
   ```
   Atau buat file `.env` manual di root project

2. **Edit file `.env`** dan paste Client ID Anda:
   ```
   VITE_GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   ```
   (ganti dengan Client ID Anda yang sebenarnya)

3. **Restart dev server**:
   - Stop server (Ctrl+C)
   - Jalankan lagi: `npm run dev`

### Testing

Setelah setup, coba:
1. Klik tombol "Masuk dengan Google" atau "Daftar dengan Google"
2. Popup Google akan muncul
3. Pilih akun Google Anda
4. Setelah berhasil, akan muncul alert dengan data user

**Catatan:** 
- Jika Client ID tidak diatur, aplikasi tetap bisa berjalan dengan form login/register manual
- Tombol Google akan menampilkan alert jika Client ID belum dikonfigurasi

## Development

```bash
npm install
npm run dev
```

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
