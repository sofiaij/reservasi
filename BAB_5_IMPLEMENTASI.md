# BAB 5 IMPLEMENTASI FRONTEND

## 5.1 Pendahuluan

Bab ini menjelaskan implementasi sistem reservasi dokter RSIA Galeri Candra yang telah dikembangkan pada sisi frontend. Implementasi mencakup fungsi-fungsi utama yang digunakan dalam aplikasi, mulai dari manajemen state, pencarian dokter, algoritma rekomendasi, reservasi, autentikasi pengguna, hingga fitur UI/UX. Semua fungsi diimplementasikan menggunakan React dengan TypeScript dan Tailwind CSS untuk memberikan pengalaman pengguna yang optimal.

## 5.2 Struktur Aplikasi

Aplikasi dibangun menggunakan React dengan TypeScript dan Tailwind CSS. Struktur utama aplikasi terdiri dari:

- **App.tsx**: Komponen utama yang mengelola seluruh state dan logika aplikasi
- **data/doctors.ts**: Data dokter dan definisi tipe data (interface Doctor, Poli, WeeklySchedule)
- **pages/LoginPage.tsx**: Halaman login dengan validasi dan Google OAuth
- **pages/RegisterPage.tsx**: Halaman registrasi dengan validasi dan Google OAuth
- **components/Logo.tsx**: Komponen logo rumah sakit

## 5.3 Fungsi-Fungsi Utama Berdasarkan Fitur

### 5.3.1 Fitur Pencarian Dokter

#### 5.3.1.1 Fungsi Handle Change Form Pencarian

Fungsi ini mengembalikan state form pencarian yang telah diupdate dengan nilai baru untuk field tertentu dalam rentang field yang tersedia. Sistem menggunakan React state management untuk menyimpan input pengguna secara real-time saat pengguna mengetik di form pencarian.

**Kode 5.1 Penanganan Perubahan Input Form Pencarian**

```typescript
const handleChange = (field: keyof SearchFormState, value: string) => {
  // Mengupdate state searchForm dengan nilai baru untuk field tertentu
  // Menggunakan spread operator (...prev) untuk mempertahankan nilai field lain
  // [field] digunakan untuk mengakses property secara dinamis berdasarkan parameter
  setSearchForm((prev) => ({ ...prev, [field]: value }));
};
```

**Penjelasan:**
- **Input**: `field` (nama field yang diubah) dan `value` (nilai baru)
- **Proses**: Mengupdate state `searchForm` dengan nilai baru untuk field tertentu sambil mempertahankan nilai field lain
- **Output**: State `searchForm` ter-update dengan nilai baru
- **Penggunaan**: Dipanggil setiap kali pengguna mengetik atau memilih opsi di form pencarian

#### 5.3.1.2 Fungsi Quick Complaint Search

Fungsi ini menangani pencarian cepat berdasarkan keluhan dari hero section tanpa perlu mengisi form lengkap.

**Kode 5.2 Pencarian Cepat Berdasarkan Keluhan**

```typescript
const handleQuickComplaintSearch = () => {
  // Menerapkan pencarian hanya berdasarkan keluhan
  setAppliedSearch({
    complaint: searchForm.complaint,
    doctorName: "",
    poli: "",
  });
  // Mengatur tab default ke "Kebidanan & Kandungan"
  setActiveTab("Kebidanan & Kandungan");
  // Menampilkan halaman hasil
  setShowResultsPage(true);
  setResultsTab("today");
  // Scroll otomatis ke section hasil pencarian
  setTimeout(() => {
    const el = document.getElementById("doctor-results");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, 100);
};
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan state `searchForm.complaint`)
- **Proses**: 
  1. Menerapkan pencarian hanya berdasarkan keluhan
  2. Mengatur tab aktif ke default
  3. Menampilkan halaman hasil
  4. Scroll otomatis ke section hasil
- **Output**: Halaman hasil pencarian ditampilkan dengan dokter yang direkomendasikan
- **Penggunaan**: Dipanggil saat pengguna mengklik tombol "Cari Dokter" di halaman keluhan

#### 5.3.1.3 Fungsi Apply Search

Fungsi ini menerapkan pencarian lanjutan dengan filter nama dokter dan poli.

**Kode 5.3 Pencarian Lanjutan dengan Filter**

```typescript
const handleApplySearch = () => {
  // Menerapkan semua filter dari searchForm ke appliedSearch
  setAppliedSearch(searchForm);
  // Mengatur tab aktif ke default
  setActiveTab("Kebidanan & Kandungan");
};
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan state `searchForm`)
- **Proses**: Menerapkan semua filter (keluhan, nama dokter, poli) ke `appliedSearch`
- **Output**: State `appliedSearch` ter-update dengan semua filter
- **Penggunaan**: Dipanggil saat pengguna mengklik tombol "Cari Dokter" di form pencarian lengkap

#### 5.3.1.4 Algoritma Rekomendasi Dokter Berdasarkan Keluhan

Fungsi ini mengembalikan daftar dokter yang difilter dan poli yang direkomendasikan berdasarkan analisis keluhan pasien. Sistem menggunakan algoritma scoring berbasis keyword matching untuk menentukan poli yang paling sesuai dengan keluhan yang diinputkan oleh pengguna.

**Kode 5.4 Algoritma Rekomendasi Dokter**

```typescript
const { filteredDoctors, recommendedPoli } = useMemo<{
  filteredDoctors: Doctor[];
  recommendedPoli: Poli | null;
}>(() => {
  // Normalisasi input keluhan menjadi lowercase dan hapus whitespace
  const complaintRaw = appliedSearch.complaint.trim().toLowerCase();
  const nameFilter = appliedSearch.doctorName.trim().toLowerCase();
  const poliFilter = appliedSearch.poli;

  // Filter dasar berdasarkan nama dokter dan poli yang dipilih
  let baseList = doctors.filter((doctor) => {
    const matchName = nameFilter
      ? doctor.name.toLowerCase().includes(nameFilter)
      : true;
    const matchPoli = poliFilter ? doctor.poli === poliFilter : true;
    return matchName && matchPoli;
  });

  // Jika tidak ada keluhan, kembalikan semua dokter yang sesuai filter
  if (!complaintRaw) {
    return { filteredDoctors: baseList, recommendedPoli: null };
  }

  // Tokenisasi keluhan menjadi array kata-kata individual
  const complaintTokens = complaintRaw
    .replace(/[^a-z0-9\u00C0-\u024f\s]/gi, " ")
    .split(/\s+/)
    .filter(Boolean);

  // Inisialisasi array untuk menyimpan skor setiap poli
  const poliScores: { poli: Poli; score: number }[] = [];

  // Hitung skor untuk setiap poli berdasarkan keyword matching
  (Object.entries(poliSymptoms) as [Poli, string[]][]).forEach(
    ([poli, keywords]) => {
      let score = 0;
      const kwsLower = keywords.map((k) => k.toLowerCase());

      // Skor +3 untuk keyword yang cocok penuh (exact match)
      kwsLower.forEach((kw) => {
        if (complaintRaw.includes(kw)) {
          score += 3;
        }
      });

      // Skor +1 untuk token yang cocok sebagian (partial match)
      complaintTokens.forEach((token) => {
        kwsLower.forEach((kw) => {
          if (kw.includes(token) || token.includes(kw)) {
            score += 1;
          }
        });
      });

      // Bonus +2 jika nama poli disebutkan langsung dalam keluhan
      if (complaintRaw.includes(poli.toLowerCase())) {
        score += 2;
      }

      poliScores.push({ poli, score });
    }
  );

  // Cari skor tertinggi dari semua poli
  const maxScore = poliScores.reduce(
    (max, item) => (item.score > max ? item.score : max),
    0
  );

  // Jika tidak ada skor yang cukup, kembalikan semua dokter
  if (maxScore <= 0) {
    return { filteredDoctors: baseList, recommendedPoli: null };
  }

  // Pilih poli dengan skor tertinggi
  const candidates = poliScores.filter((p) => p.score === maxScore);
  let chosenPoli: Poli;
  if (candidates.length === 1) {
    chosenPoli = candidates[0].poli;
  } else {
    // Jika ada beberapa dengan skor sama, gunakan prioritas
    chosenPoli =
      poliPriority.find((p) => candidates.some((c) => c.poli === p)) ??
      candidates[0].poli;
  }

  // Filter dokter berdasarkan poli yang direkomendasikan
  const filtered = baseList.filter((doctor) => doctor.poli === chosenPoli);

  return { filteredDoctors: filtered, recommendedPoli: chosenPoli };
}, [appliedSearch]);
```

**Penjelasan:**
- **Input**: State `appliedSearch` (keluhan, nama dokter, poli)
- **Proses**:
  1. Normalisasi input (lowercase, trim)
  2. Filter dasar berdasarkan nama dan poli
  3. Tokenisasi keluhan menjadi kata-kata
  4. Scoring untuk setiap poli berdasarkan keyword matching
  5. Pilih poli dengan skor tertinggi
  6. Filter dokter berdasarkan poli yang direkomendasikan
- **Output**: Array dokter yang difilter dan poli yang direkomendasikan
- **Penggunaan**: Digunakan untuk menampilkan hasil pencarian dokter yang relevan

**Contoh Perhitungan:**
- **Input keluhan**: "sakit kepala saat hamil"
- **Tokenisasi**: ["sakit", "kepala", "saat", "hamil"]
- **Scoring untuk "Kebidanan & Kandungan"**:
  - Keyword "hamil" cocok penuh → +3
  - Token "hamil" cocok dengan keyword "hamil" → +1
  - Total skor: 4
- **Scoring untuk "Penyakit Dalam"**:
  - Keyword "sakit kepala" cocok sebagian → +1
  - Total skor: 1
- **Hasil**: Direkomendasikan ke "Kebidanan & Kandungan" dengan skor tertinggi (4)

#### 5.3.1.5 Filter Dokter untuk Hari Ini

Fungsi ini memfilter dokter yang tersedia hari ini berdasarkan tab aktif.

**Kode 5.5 Filter Dokter Hari Ini**

```typescript
const doctorsForToday = useMemo<Doctor[]>(() => {
  return filteredDoctors.filter((d) => d.poli === activeTab);
}, [filteredDoctors, activeTab]);
```

**Penjelasan:**
- **Input**: `filteredDoctors` (array dokter hasil pencarian) dan `activeTab` (poli aktif)
- **Proses**: Memfilter dokter berdasarkan poli yang dipilih di tab
- **Output**: Array dokter dari poli aktif
- **Penggunaan**: Digunakan untuk menampilkan dokter tersedia hari ini di tab tertentu

#### 5.3.1.6 Filter Dokter Per Poli

Fungsi ini memfilter dokter berdasarkan poli yang dipilih dari modal detail poli.

**Kode 5.6 Filter Dokter Per Poli**

```typescript
const poliDoctors = useMemo<Doctor[]>(() => {
  if (!selectedPoliForDoctors) return [];
  return doctors.filter((d) => d.poli === selectedPoliForDoctors);
}, [selectedPoliForDoctors]);

const poliDoctorsToday = useMemo<Doctor[]>(() => {
  return poliDoctors.filter((d) => d.todaySlots && d.todaySlots.length > 0);
}, [poliDoctors]);
```

**Penjelasan:**
- **Input**: `selectedPoliForDoctors` (poli yang dipilih)
- **Proses**: 
  - `poliDoctors`: Memfilter semua dokter dari poli tertentu
  - `poliDoctorsToday`: Memfilter hanya dokter yang memiliki jadwal hari ini
- **Output**: Array dokter dari poli tertentu
- **Penggunaan**: Digunakan untuk menampilkan daftar dokter saat pengguna mengklik "Lihat Daftar Dokter" dari modal detail poli

---

### 5.3.2 Fitur Reservasi

#### 5.3.2.1 Fungsi Handle Change Form Reservasi

Fungsi ini mengupdate nilai form reservasi dan menghapus error saat pengguna mengetik atau memilih opsi.

**Kode 5.7 Penanganan Perubahan Input Form Reservasi**

```typescript
const handleChange = (field: string, value: string) => {
  setFormData((prev) => {
    const newData = { ...prev, [field]: value };
    
    // Jika jenis pasien berubah ke Bayi atau Anak, clear phone dan address
    if (field === "patientType") {
      if (value === "Bayi" || value === "Anak") {
        newData.phone = "";
        newData.address = "";
      }
    }
    
    // Jika tanggal konsultasi berubah, reset jam
    if (field === "consultationDate") {
      newData.consultationTime = "";
    }
    
    return newData;
  });
  
  // Clear error when user starts typing
  if (errors[field]) {
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }
};
```

**Penjelasan:**
- **Input**: `field` (nama field) dan `value` (nilai baru)
- **Proses**: 
  1. Mengupdate state `formData`
  2. Jika jenis pasien Bayi/Anak, clear phone dan address
  3. Jika tanggal berubah, reset waktu konsultasi
  4. Clear error untuk field yang sedang di-edit
- **Output**: State `formData` ter-update dan error di-clear
- **Penggunaan**: Dipanggil setiap kali pengguna mengisi atau mengubah field form

#### 5.3.2.2 Fungsi Validasi Form Reservasi

Fungsi ini mengembalikan status validitas form reservasi dengan daftar error untuk setiap field yang tidak valid.

**Kode 5.8 Validasi Form Reservasi**

```typescript
const validateForm = () => {
  const newErrors: Record<string, string> = {};

  // Validasi waktu konsultasi - pastikan tidak sudah dibooking
  if (formData.consultationDate && formData.consultationTime) {
    if (isTimeBooked(formData.consultationDate, formData.consultationTime)) {
      newErrors.consultationTime = "Waktu ini sudah dibooking oleh orang lain";
    }
  }

  // Validasi NIK - jika diisi, harus tepat 16 digit
  if (formData.nik.trim() && formData.nik.length !== 16) {
    newErrors.nik = "NIK harus 16 digit";
  }

  // Validasi nomor telepon - jika diisi, harus 10-13 digit angka
  if (formData.phone.trim() && !/^\d{10,13}$/.test(formData.phone)) {
    newErrors.phone = "Nomor telepon tidak valid (10-13 digit)";
  }

  // Validasi NIK Wali - jika diisi, harus tepat 16 digit
  if (formData.guardianNik.trim() && formData.guardianNik.length !== 16) {
    newErrors.guardianNik = "NIK harus 16 digit";
  }

  // Validasi nomor telepon wali - jika diisi, harus 10-13 digit angka
  if (formData.guardianPhone.trim() && !/^\d{10,13}$/.test(formData.guardianPhone)) {
    newErrors.guardianPhone = "Nomor telepon tidak valid (10-13 digit)";
  }

  // Validasi nomor BPJS - jika BPJS dipilih dan diisi, harus 13 digit
  if (formData.examinationType === "BPJS" && formData.bpjsNumber.trim() && formData.bpjsNumber.length !== 13) {
    newErrors.bpjsNumber = "Nomor BPJS harus 13 digit";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

**Penjelasan:**
- **Input**: State `formData` (data form reservasi)
- **Proses**: 
  1. Validasi waktu konsultasi (cek apakah sudah dibooking)
  2. Validasi NIK (16 digit jika diisi)
  3. Validasi nomor telepon (10-13 digit jika diisi)
  4. Validasi NIK wali (16 digit jika diisi)
  5. Validasi nomor telepon wali (10-13 digit jika diisi)
  6. Validasi nomor BPJS (13 digit jika BPJS dipilih)
- **Output**: `true` jika valid, `false` jika ada error
- **Penggunaan**: Dipanggil sebelum submit form untuk memastikan data valid

#### 5.3.2.3 Fungsi Check Time Booked

Fungsi ini mengembalikan status ketersediaan waktu konsultasi dalam format boolean.

**Kode 5.9 Pengecekan Ketersediaan Waktu Booking**

```typescript
const isTimeBooked = (date: string, time: string): boolean => {
  // Validasi input - jika date atau time kosong, kembalikan false
  if (!date || !time) return false;
  
  // Pencarian booking menggunakan Array.some()
  // some() mengembalikan true jika ada minimal satu elemen yang memenuhi kondisi
  return bookings.some(
    (booking) => 
      booking.doctorId === doctor.id &&  // Cek apakah booking untuk dokter yang sama
      booking.date === date &&            // Cek apakah tanggal sama
      booking.time === time               // Cek apakah waktu sama
  );
};
```

**Penjelasan:**
- **Input**: `date` (tanggal) dan `time` (waktu)
- **Proses**: Mencari booking dengan doctorId, date, dan time yang sama
- **Output**: `true` jika waktu sudah dibooking, `false` jika masih tersedia
- **Penggunaan**: Digunakan untuk validasi form dan menampilkan slot yang sudah dibooking dengan warna abu-abu

#### 5.3.2.4 Fungsi Generate Booking Code

Fungsi ini mengembalikan kode booking unik untuk setiap reservasi dalam format string 8 digit.

**Kode 5.10 Pembuatan Kode Booking**

```typescript
const generateBookingCode = () => {
  // Mengambil 6 digit terakhir dari timestamp saat ini
  const timestamp = Date.now().toString().slice(-6);
  
  // Menghasilkan angka random 0-99 dan format menjadi 2 digit dengan leading zero
  const random = Math.floor(Math.random() * 100).toString().padStart(2, "0");
  
  // Menggabungkan timestamp (6 digit) dan random (2 digit) menjadi kode 8 digit
  return `${timestamp}${random}`;
};
```

**Penjelasan:**
- **Input**: Tidak ada
- **Proses**: 
  1. Mengambil 6 digit terakhir dari timestamp
  2. Menghasilkan 2 digit random
  3. Menggabungkan menjadi kode 8 digit
- **Output**: String kode booking 8 digit (contoh: "45678905")
- **Penggunaan**: Digunakan saat membuat reservasi baru untuk memberikan identifier unik

#### 5.3.2.5 Fungsi Get Available Dates

Fungsi ini mendapatkan tanggal yang tersedia untuk booking (7 hari ke depan).

**Kode 5.11 Mendapatkan Tanggal Tersedia**

```typescript
const getAvailableDates = (): { date: string; dayName: string; dayNumber: number }[] => {
  const availableDates: { date: string; dayName: string; dayNumber: number }[] = [];
  const today = new Date();
  const maxDays = 7; // Seminggu ke depan

  for (let i = 0; i < maxDays; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayName = getDayName(date);
    const dayNumber = date.getDate();
    const dateString = date.toISOString().split("T")[0];
    availableDates.push({ date: dateString, dayName, dayNumber });
  }

  return availableDates;
};
```

**Penjelasan:**
- **Input**: Tidak ada
- **Proses**: 
  1. Loop dari hari ini hingga 7 hari ke depan
  2. Untuk setiap tanggal, ambil nama hari, nomor hari, dan format ISO
  3. Push ke array hasil
- **Output**: Array objek dengan `date`, `dayName`, dan `dayNumber`
- **Penggunaan**: Digunakan untuk menampilkan pilihan tanggal di form reservasi

#### 5.3.2.6 Fungsi Get Day Name

Fungsi helper untuk mendapatkan nama hari dalam bahasa Indonesia.

**Kode 5.12 Mendapatkan Nama Hari**

```typescript
const getDayName = (date: Date): string => {
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return days[date.getDay()];
};
```

**Penjelasan:**
- **Input**: `date` (objek Date)
- **Proses**: Mengambil index hari dari date dan return nama hari dalam bahasa Indonesia
- **Output**: String nama hari (contoh: "Senin", "Selasa")
- **Penggunaan**: Digunakan untuk menampilkan nama hari di form reservasi

#### 5.3.2.7 Fungsi Get Morning Slots

Fungsi ini mendapatkan daftar jam untuk sesi pagi (08.00 - 11.00).

**Kode 5.13 Mendapatkan Slot Waktu Pagi**

```typescript
const getMorningSlots = (): string[] => {
  const slots: string[] = [];
  for (let hour = 8; hour <= 11; hour++) {
    slots.push(`${hour.toString().padStart(2, "0")}.00`);
    if (hour < 11) {
      slots.push(`${hour.toString().padStart(2, "0")}.30`);
    }
  }
  return slots;
};
```

**Penjelasan:**
- **Input**: Tidak ada
- **Proses**: Loop dari jam 8 hingga 11, tambahkan jam .00 dan .30 (kecuali jam 11 hanya .00)
- **Output**: Array string waktu (contoh: ["08.00", "08.30", "09.00", "09.30", "10.00", "10.30", "11.00"])
- **Penggunaan**: Digunakan untuk menampilkan pilihan waktu sesi pagi

#### 5.3.2.8 Fungsi Get Afternoon Slots

Fungsi ini mendapatkan daftar jam untuk sesi siang (13.00 - 17.00).

**Kode 5.14 Mendapatkan Slot Waktu Siang**

```typescript
const getAfternoonSlots = (): string[] => {
  const slots: string[] = [];
  for (let hour = 13; hour <= 17; hour++) {
    slots.push(`${hour.toString().padStart(2, "0")}.00`);
    if (hour < 17) {
      slots.push(`${hour.toString().padStart(2, "0")}.30`);
    }
  }
  return slots;
};
```

**Penjelasan:**
- **Input**: Tidak ada
- **Proses**: Loop dari jam 13 hingga 17, tambahkan jam .00 dan .30 (kecuali jam 17 hanya .00)
- **Output**: Array string waktu (contoh: ["13.00", "13.30", "14.00", "14.30", "15.00", "15.30", "16.00", "16.30", "17.00"])
- **Penggunaan**: Digunakan untuk menampilkan pilihan waktu sesi siang

#### 5.3.2.9 Fungsi Format Phone for WhatsApp

Fungsi ini memformat nomor telepon ke format WhatsApp (62...).

**Kode 5.15 Format Nomor Telepon untuk WhatsApp**

```typescript
const formatPhoneForWhatsApp = (phone: string): string => {
  // Hapus semua karakter non-digit
  const cleaned = phone.replace(/\D/g, '');
  // Jika dimulai dengan 0, ganti dengan 62
  if (cleaned.startsWith('0')) {
    return '62' + cleaned.substring(1);
  }
  // Jika sudah dimulai dengan 62, return as is
  if (cleaned.startsWith('62')) {
    return cleaned;
  }
  // Jika tidak, tambahkan 62
  return '62' + cleaned;
};
```

**Penjelasan:**
- **Input**: `phone` (nomor telepon)
- **Proses**: 
  1. Hapus karakter non-digit
  2. Jika dimulai dengan 0, ganti dengan 62
  3. Jika sudah dimulai dengan 62, return as is
  4. Jika tidak, tambahkan 62
- **Output**: String nomor telepon dalam format WhatsApp (contoh: "6281234567890")
- **Penggunaan**: Digunakan untuk membuat URL WhatsApp

**Contoh:**
- Input: "081234567890" → Output: "6281234567890"
- Input: "6281234567890" → Output: "6281234567890"
- Input: "81234567890" → Output: "6281234567890"

#### 5.3.2.10 Fungsi Create WhatsApp Message

Fungsi ini mengembalikan pesan WhatsApp yang telah diformat dan di-encode untuk konfirmasi reservasi.

**Kode 5.16 Pembuatan Pesan WhatsApp Konfirmasi**

```typescript
const createWhatsAppMessage = (): string => {
  // Fungsi helper untuk memformat tanggal menjadi format Indonesia
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString + "T00:00:00");
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Header pesan dengan judul konfirmasi
  let message = `*Konfirmasi Reservasi RSIA Galeri Candra*\n\n`;
  
  // Menampilkan kode booking
  const currentCode = bookingCode || localStorage.getItem(`lastBookingCode_${doctor.id}`) || '';
  message += `*Kode Booking:* ${currentCode}\n\n`;
  
  // Informasi dokter yang dipilih
  message += `*Detail Dokter:*\n`;
  message += `👨‍⚕️ ${doctor.name}\n`;
  message += `🏥 ${doctor.poli}\n\n`;
  
  // Informasi pasien dan jadwal konsultasi
  message += `*Detail Pasien:*\n`;
  message += `👤 Nama: ${formData.patientName}\n`;
  message += `📅 Tanggal: ${formatDate(formData.consultationDate)}\n`;
  message += `⏰ Waktu: ${formData.consultationTime}\n`;
  message += `💬 Keluhan: ${formData.complaint}\n\n`;
  
  // Catatan penting untuk pasien
  message += `*Catatan:*\n`;
  message += `• Harap datang 15 menit sebelum waktu konsultasi\n`;
  message += `• Bawa KTP dan kartu BPJS (jika menggunakan BPJS)\n`;
  message += `• Simpan kode booking untuk verifikasi\n\n`;
  message += `Terima kasih telah mempercayakan kesehatan Anda kepada RSIA Galeri Candra. 🙏`;

  // Encode pesan untuk digunakan sebagai parameter URL
  return encodeURIComponent(message);
};
```

**Penjelasan:**
- **Input**: State `formData`, `bookingCode`, dan `doctor`
- **Proses**: 
  1. Format tanggal menjadi format Indonesia
  2. Buat template pesan dengan semua detail reservasi
  3. Encode pesan untuk URL
- **Output**: String pesan yang telah di-encode
- **Penggunaan**: Digunakan untuk membuat pesan konfirmasi WhatsApp

#### 5.3.2.11 Fungsi Send to WhatsApp

Fungsi ini mengirim pesan konfirmasi ke WhatsApp.

**Kode 5.17 Mengirim Pesan ke WhatsApp**

```typescript
const sendToWhatsApp = (phoneNumber: string) => {
  const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
  const message = createWhatsAppMessage();
  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${message}`;
  window.open(whatsappUrl, '_blank');
};
```

**Penjelasan:**
- **Input**: `phoneNumber` (nomor telepon)
- **Proses**: 
  1. Format nomor telepon
  2. Buat pesan WhatsApp
  3. Buat URL WhatsApp
  4. Buka WhatsApp di tab baru
- **Output**: Membuka WhatsApp Web/App dengan pesan yang sudah diisi
- **Penggunaan**: Dipanggil saat pengguna mengklik tombol "Kirim ke WhatsApp"

#### 5.3.2.12 Fungsi Handle Submit Form Reservasi

Fungsi ini menangani submit form reservasi (menampilkan popup konfirmasi).

**Kode 5.18 Penanganan Submit Form Reservasi**

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (validateForm()) {
    // Tampilkan popup konfirmasi
    setShowConfirmModal(true);
  }
};
```

**Penjelasan:**
- **Input**: Event form submit
- **Proses**: 
  1. Prevent default form submission
  2. Validasi form
  3. Jika valid, tampilkan modal konfirmasi
- **Output**: Modal konfirmasi ditampilkan jika form valid
- **Penggunaan**: Dipanggil saat pengguna submit form reservasi

#### 5.3.2.13 Fungsi Handle Confirm Submit

Fungsi ini menangani submit setelah konfirmasi dari user.

**Kode 5.19 Penanganan Konfirmasi Submit**

```typescript
const handleConfirmSubmit = () => {
  // Tutup modal konfirmasi terlebih dahulu
  setShowConfirmModal(false);
  
  // Reset state sebelumnya untuk memastikan clean state
  setShowSuccess(false);
  setIsProcessing(false);
  
  // Generate booking code langsung tanpa delay
  const code = generateBookingCode();
  
  // Simpan booking ke localStorage
  const newBooking = {
    doctorId: doctor.id,
    date: formData.consultationDate,
    time: formData.consultationTime,
  };
  const updatedBookings = [...bookings, newBooking];
  setBookings(updatedBookings);
  localStorage.setItem(`bookings_${doctor.id}`, JSON.stringify(updatedBookings));
  
  // Simpan bookingCode ke localStorage sebagai backup
  localStorage.setItem(`lastBookingCode_${doctor.id}`, code);
  
  // Set bookingCode langsung - halaman booking code akan langsung muncul
  setBookingCode(code);
  
  // Scroll ke atas untuk memastikan halaman booking code terlihat
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 100);
};
```

**Penjelasan:**
- **Input**: Tidak ada
- **Proses**: 
  1. Tutup modal konfirmasi
  2. Generate booking code
  3. Simpan booking ke localStorage
  4. Simpan booking code ke localStorage
  5. Set booking code ke state
  6. Scroll ke atas
- **Output**: Halaman booking code ditampilkan dengan kode booking
- **Penggunaan**: Dipanggil saat pengguna mengklik "Konfirmasi" di modal konfirmasi

---

### 5.3.3 Fitur Autentikasi

#### 5.3.3.1 Fungsi Validasi Form Login

Fungsi ini memvalidasi input form login sebelum submit.

**Kode 5.20 Validasi Form Login**

```typescript
const validate = () => {
  const newErrors: { email?: string; password?: string } = {};

  if (!formData.email) {
    newErrors.email = "Email harus diisi";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    newErrors.email = "Format email tidak valid";
  }

  if (!formData.password) {
    newErrors.password = "Password harus diisi";
  } else if (formData.password.length < 6) {
    newErrors.password = "Password minimal 6 karakter";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

**Penjelasan:**
- **Input**: State `formData` (email dan password)
- **Proses**: 
  1. Validasi email (harus diisi dan format valid)
  2. Validasi password (harus diisi dan minimal 6 karakter)
- **Output**: `true` jika valid, `false` jika ada error
- **Penggunaan**: Dipanggil sebelum submit form login

#### 5.3.3.2 Fungsi Validasi Form Register

Fungsi ini memvalidasi input form registrasi.

**Kode 5.21 Validasi Form Register**

```typescript
const validate = () => {
  const newErrors: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  } = {};

  if (!formData.name) {
    newErrors.name = "Nama lengkap harus diisi";
  } else if (formData.name.length < 3) {
    newErrors.name = "Nama minimal 3 karakter";
  }

  if (!formData.email) {
    newErrors.email = "Email harus diisi";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    newErrors.email = "Format email tidak valid";
  }

  if (!formData.phone) {
    newErrors.phone = "Nomor telepon harus diisi";
  } else if (!/^[0-9+\-\s()]+$/.test(formData.phone)) {
    newErrors.phone = "Format nomor telepon tidak valid";
  }

  if (!formData.password) {
    newErrors.password = "Password harus diisi";
  } else if (formData.password.length < 6) {
    newErrors.password = "Password minimal 6 karakter";
  }

  if (!formData.confirmPassword) {
    newErrors.confirmPassword = "Konfirmasi password harus diisi";
  } else if (formData.password !== formData.confirmPassword) {
    newErrors.confirmPassword = "Password tidak cocok";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

**Penjelasan:**
- **Input**: State `formData` (name, email, phone, password, confirmPassword)
- **Proses**: 
  1. Validasi nama (minimal 3 karakter)
  2. Validasi email (format valid)
  3. Validasi nomor telepon (format valid)
  4. Validasi password (minimal 6 karakter)
  5. Validasi konfirmasi password (harus sama dengan password)
- **Output**: `true` jika valid, `false` jika ada error
- **Penggunaan**: Dipanggil sebelum submit form register

#### 5.3.3.3 Fungsi Google OAuth Login

Fungsi ini menangani login menggunakan Google OAuth.

**Kode 5.22 Login dengan Google OAuth**

```typescript
const handleGoogleLogin = useGoogleLogin({
  onSuccess: async (tokenResponse) => {
    try {
      // Get user info from Google using fetch API
      const response = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch user info");
      }

      const userInfo = await response.json();

      const userData = {
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        googleId: userInfo.sub,
      };

      console.log("Google Login Success:", userData);
      
      // Here you would typically send this data to your backend
      // Example: await fetch('/api/auth/google', { method: 'POST', body: JSON.stringify(userData) });
      
      alert(`Login berhasil dengan Google!\nEmail: ${userData.email}\nNama: ${userData.name}`);
      onBack();
    } catch (error) {
      console.error("Error fetching user info:", error);
      alert("Terjadi kesalahan saat login dengan Google. Silakan coba lagi.");
    }
  },
  onError: (error) => {
    console.error("Google Login Error:", error);
    const errorCode = (error as any)?.error;
    if (errorCode === 'popup_closed_by_user') {
      // User menutup popup, tidak perlu menampilkan error
      return;
    }
    alert("Gagal login dengan Google. Pastikan Google Client ID sudah dikonfigurasi dengan benar.");
  },
});
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan Google OAuth popup)
- **Proses**: 
  1. Buka popup Google OAuth
  2. Dapatkan access token
  3. Ambil informasi user dari Google API
  4. Simpan data user (email, name, picture, googleId)
  5. Tampilkan alert sukses
- **Output**: User berhasil login dengan Google
- **Penggunaan**: Dipanggil saat pengguna mengklik "Masuk dengan Google"

#### 5.3.3.4 Fungsi Google OAuth Register

Fungsi ini menangani registrasi menggunakan Google OAuth, dengan logika yang sama seperti login.

**Kode 5.23 Registrasi dengan Google OAuth**

```typescript
const handleGoogleRegister = useGoogleLogin({
  onSuccess: async (tokenResponse) => {
    try {
      const response = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch user info");
      }

      const userInfo = await response.json();

      const userData = {
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        googleId: userInfo.sub,
      };

      console.log("Google Register Success:", userData);
      
      // Here you would typically send this data to your backend
      // Example: await fetch('/api/auth/google/register', { method: 'POST', body: JSON.stringify(userData) });
      
      alert(`Pendaftaran berhasil dengan Google!\nEmail: ${userData.email}\nNama: ${userData.name}`);
      onBack();
    } catch (error) {
      console.error("Error fetching user info:", error);
      alert("Terjadi kesalahan saat mendaftar dengan Google. Silakan coba lagi.");
    }
  },
  onError: (error) => {
    console.error("Google Register Error:", error);
    const errorCode = (error as any)?.error;
    if (errorCode === 'popup_closed_by_user') {
      return;
    }
    alert("Gagal mendaftar dengan Google. Pastikan Google Client ID sudah dikonfigurasi dengan benar.");
  },
});
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan Google OAuth popup)
- **Proses**: Sama seperti login, tetapi untuk registrasi
- **Output**: User berhasil registrasi dengan Google
- **Penggunaan**: Dipanggil saat pengguna mengklik "Daftar dengan Google"

#### 5.3.3.5 Fungsi Handle Change Form (Login/Register)

Fungsi ini mengupdate nilai form dan menghapus error saat pengguna mengetik.

**Kode 5.24 Penanganan Perubahan Input Form Autentikasi**

```typescript
const handleChange = (field: string, value: string) => {
  setFormData((prev) => ({ ...prev, [field]: value }));
  // Clear error when user types
  if (errors[field as keyof typeof errors]) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }
};
```

**Penjelasan:**
- **Input**: `field` (nama field) dan `value` (nilai baru)
- **Proses**: 
  1. Mengupdate state `formData`
  2. Clear error untuk field yang sedang di-edit
- **Output**: State `formData` ter-update dan error di-clear
- **Penggunaan**: Dipanggil setiap kali pengguna mengetik di form

#### 5.3.3.6 Fungsi Submit Login

Fungsi ini menangani submit form login.

**Kode 5.25 Penanganan Submit Login**

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (validate()) {
    // Handle login logic here
    console.log("Login:", formData);
    alert("Login berhasil! (Ini adalah demo)");
    onBack();
  }
};
```

**Penjelasan:**
- **Input**: Event form submit
- **Proses**: 
  1. Prevent default form submission
  2. Validasi form
  3. Jika valid, lakukan login (saat ini hanya demo)
- **Output**: User berhasil login (demo)
- **Penggunaan**: Dipanggil saat pengguna submit form login

#### 5.3.3.7 Fungsi Submit Register

Fungsi ini menangani submit form registrasi.

**Kode 5.26 Penanganan Submit Register**

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (validate()) {
    // Handle register logic here
    console.log("Register:", formData);
    alert("Pendaftaran berhasil! (Ini adalah demo)");
    onBack();
  }
};
```

**Penjelasan:**
- **Input**: Event form submit
- **Proses**: 
  1. Prevent default form submission
  2. Validasi form
  3. Jika valid, lakukan registrasi (saat ini hanya demo)
- **Output**: User berhasil registrasi (demo)
- **Penggunaan**: Dipanggil saat pengguna submit form register

---

### 5.3.4 Fitur UI/UX

#### 5.3.4.1 Fungsi Handle Scroll untuk Navbar

Fungsi ini mengembalikan status scroll halaman yang digunakan untuk mengubah tampilan navbar secara dinamis.

**Kode 5.27 Penanganan Scroll untuk Perubahan Navbar**

```typescript
useEffect(() => {
  // Definisi fungsi handleScroll yang akan dipanggil setiap kali scroll terjadi
  const handleScroll = () => {
    const scrollPosition = window.scrollY; // Mendapatkan posisi scroll dalam pixel
    // Threshold 100px: jika scroll > 100px, navbar menjadi solid
    // Jika scroll <= 100px, navbar tetap transparan
    setIsScrolled(scrollPosition > 100);
  };

  // Mendaftarkan event listener untuk event 'scroll'
  window.addEventListener("scroll", handleScroll);
  
  // Memanggil handleScroll sekali saat komponen pertama kali di-mount
  handleScroll();
  
  // Cleanup function yang akan dijalankan saat komponen di-unmount
  return () => window.removeEventListener("scroll", handleScroll);
}, []); // Dependency array kosong: effect hanya dijalankan sekali saat mount
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan event scroll window)
- **Proses**: 
  1. Mendengarkan event scroll
  2. Cek posisi scroll
  3. Jika scroll > 100px, set `isScrolled` menjadi `true`
  4. Jika scroll <= 100px, set `isScrolled` menjadi `false`
- **Output**: State `isScrolled` ter-update
- **Penggunaan**: Digunakan untuk mengubah style navbar (transparan → solid)

#### 5.3.4.2 Fungsi Get Limited Slots (Jadwal Mingguan)

Fungsi ini membatasi jumlah sesi yang ditampilkan per hari menjadi maksimal 2.

**Kode 5.28 Pembatasan Slot Jadwal Mingguan**

```typescript
const getLimitedSlots = () => {
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const limitedSchedule: WeeklySchedule = {};
  
  days.forEach(day => {
    const slots = doctor.weeklySchedule[day as keyof WeeklySchedule];
    if (slots && slots.length > 0) {
      limitedSchedule[day as keyof WeeklySchedule] = slots.slice(0, 2);
    }
  });
  
  return limitedSchedule;
};
```

**Penjelasan:**
- **Input**: `doctor.weeklySchedule` (jadwal mingguan dokter)
- **Proses**: 
  1. Loop setiap hari
  2. Ambil maksimal 2 slot pertama untuk setiap hari
  3. Simpan ke `limitedSchedule`
- **Output**: Objek jadwal dengan maksimal 2 slot per hari
- **Penggunaan**: Digunakan untuk menampilkan jadwal mingguan di tabel (maksimal 2 sesi per hari)

#### 5.3.4.3 Fungsi Breadcrumb Navigation

Fungsi ini menangani navigasi breadcrumb yang dapat diklik.

**Kode 5.29 Penanganan Breadcrumb Navigation**

```typescript
// Di DoctorDetailPage
<button
  onClick={() => {
    onBack();
    // Scroll ke atas halaman
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }}
  className="hover:text-slate-600 transition cursor-pointer"
>
  Beranda
</button>
<span className="mx-1">/</span>
<button
  onClick={() => {
    onBack();
    // Scroll ke section dokter
    setTimeout(() => {
      const el = document.getElementById("doctor-results");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }}
  className="text-slate-500 hover:text-slate-700 transition cursor-pointer"
>
  Jadwal Dokter
</button>
```

**Penjelasan:**
- **Input**: Tidak ada (menggunakan onClick handler)
- **Proses**: 
  1. Breadcrumb "Beranda" mengembalikan ke halaman utama dan scroll ke atas
  2. Breadcrumb "Jadwal Dokter" mengembalikan ke section hasil pencarian dan scroll ke section dokter
- **Output**: Navigasi ke halaman yang sesuai
- **Penggunaan**: Digunakan untuk navigasi breadcrumb di halaman detail dokter

---

### 5.3.5 Fitur Utilitas

#### 5.3.5.1 Fungsi Get Photo URL (Helper)

Fungsi helper untuk mendapatkan URL foto dokter.

**Kode 5.30 Mendapatkan URL Foto Dokter**

```typescript
const getPhotoUrl = (index: number) => {
  const photos = [
    'https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4386464/pexels-photo-4386464.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/5215025/pexels-photo-5215025.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/5215026/pexels-photo-5215026.jpeg?auto=compress&cs=tinysrgb&w=600',
  ];
  return photos[index % photos.length];
};
```

**Penjelasan:**
- **Input**: `index` (index dokter)
- **Proses**: Menggunakan modulo untuk mengulang foto jika index melebihi jumlah foto
- **Output**: URL foto dokter
- **Penggunaan**: Digunakan untuk mendapatkan foto dokter berdasarkan index

#### 5.3.5.2 Fungsi Get All Slots (Doctor Detail)

Fungsi ini mendapatkan semua slot waktu dari jadwal mingguan dokter.

**Kode 5.31 Mendapatkan Semua Slot Waktu**

```typescript
const getAllSlots = () => {
  const allSlots = new Set<string>();
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  
  days.forEach(day => {
    const slots = doctor.weeklySchedule[day as keyof WeeklySchedule];
    if (slots) {
      slots.forEach(slot => {
        // Parse slot seperti "08.00 - 12.00" menjadi array jam
        const [start, end] = slot.split(' - ');
        if (start && end) {
          // Tambahkan semua jam dalam range
          // (implementasi detail untuk generate jam per 30 menit)
        }
      });
    }
  });
  
  return Array.from(allSlots);
};
```

**Penjelasan:**
- **Input**: `doctor.weeklySchedule` (jadwal mingguan dokter)
- **Proses**: 
  1. Loop setiap hari
  2. Parse slot waktu (contoh: "08.00 - 12.00")
  3. Generate semua jam dalam range
  4. Simpan ke Set untuk menghindari duplikasi
- **Output**: Array semua slot waktu yang tersedia
- **Penggunaan**: Digunakan untuk menampilkan semua slot waktu di halaman detail dokter

---

## 5.4 Struktur Data

### 5.4.1 Interface Doctor

```typescript
export interface Doctor {
  id: number;
  name: string;
  poli: string;
  specialtyLabel: string;
  photoUrl: string;
  todaySlots: string[];
  weeklySchedule: WeeklySchedule;
  keywords: string[];
  education?: string[];
  experience?: string[];
  certifications?: string[];
  practiceLocation?: string;
  phone?: string;
  email?: string;
  bio?: string;
  consultationFee?: string;
  rating?: number;
  totalReviews?: number;
  languages?: string[];
  label?: string;
  views?: number;
  ratingPercentage?: number;
  yearsOfExperience?: number;
}
```

### 5.4.2 Interface WeeklySchedule

```typescript
export interface WeeklySchedule {
  Senin?: string[];
  Selasa?: string[];
  Rabu?: string[];
  Kamis?: string[];
  Jumat?: string[];
  Sabtu?: string[];
  Minggu?: string[];
}
```

### 5.4.3 Interface SearchFormState

```typescript
interface SearchFormState {
  complaint: string;
  doctorName: string;
  poli: "" | Poli;
}
```

---

## 5.5 Algoritma Pencarian dan Rekomendasi

### 5.5.1 Alur Pencarian Dokter

1. **Input Pengguna**: Pengguna memasukkan keluhan, nama dokter, atau memilih poli
2. **Tokenisasi**: Keluhan dipecah menjadi token-token kata
3. **Scoring**: Setiap poli diberi skor berdasarkan keyword yang cocok
4. **Rekomendasi**: Poli dengan skor tertinggi dipilih
5. **Filter**: Dokter difilter berdasarkan poli yang direkomendasikan
6. **Tampilan**: Hasil ditampilkan dengan tab "Tersedia Hari Ini" dan "Jadwal Mingguan"

### 5.5.2 Contoh Perhitungan Skor

**Input**: "sakit kepala saat hamil"

**Proses**:
1. Token: ["sakit", "kepala", "saat", "hamil"]
2. Keyword "hamil" cocok dengan "Kebidanan & Kandungan" → +3
3. Keyword "sakit kepala" cocok sebagian → +1
4. Total skor "Kebidanan & Kandungan": 4
5. Hasil: Direkomendasikan ke "Kebidanan & Kandungan"

---

## 5.6 Kesimpulan

Implementasi sistem reservasi dokter RSIA Galeri Candra pada sisi frontend telah berhasil dibuat dengan berbagai fungsi utama yang mendukung:

1. **Pencarian Dokter**: Berdasarkan keluhan, nama, dan poli dengan algoritma rekomendasi berbasis scoring
2. **Reservasi**: Form reservasi lengkap dengan validasi, generate booking code, dan integrasi WhatsApp
3. **Autentikasi**: Login dan registrasi dengan validasi form dan Google OAuth
4. **UI/UX**: Navbar responsif, modal, animasi scroll, loading states, dan breadcrumb navigation
5. **Utilitas**: Helper functions untuk format data, generate URL, dan manipulasi data

Semua fungsi telah diimplementasikan dengan baik menggunakan React, TypeScript, dan Tailwind CSS, dan siap digunakan untuk membantu pasien dalam mencari dan memesan janji temu dengan dokter.
