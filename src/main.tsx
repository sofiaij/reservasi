import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';
import './index.css';

// Google OAuth Client ID
// Untuk mendapatkan Client ID:
// 1. Buka https://console.cloud.google.com/
// 2. Buat project baru atau pilih project yang ada
// 3. Enable Google Identity Services API atau Google+ API
// 4. Buat OAuth 2.0 Client ID (Application type: Web application)
// 5. Tambahkan Authorized JavaScript origins: http://localhost:5173 (untuk development)
// 6. Copy Client ID dan buat file .env di root project dengan:
//    VITE_GOOGLE_CLIENT_ID=your_client_id_here
// 7. Restart dev server setelah membuat .env
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// Wrapper untuk GoogleOAuthProvider yang handle missing Client ID
// Selalu wrap dengan provider untuk menghindari error, gunakan dummy ID jika tidak ada
const AppWithGoogleAuth = () => {
  const clientId = GOOGLE_CLIENT_ID || 'dummy-client-id-for-development';
  
  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === '') {
    console.warn('Google Client ID tidak ditemukan. Login dengan Google tidak akan berfungsi. Silakan buat file .env dengan VITE_GOOGLE_CLIENT_ID');
  }
  
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <AppWithGoogleAuth />
  </React.StrictMode>
);
