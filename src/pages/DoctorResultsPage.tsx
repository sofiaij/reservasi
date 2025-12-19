// src/pages/DoctorResultsPage.tsx
import { useState } from "react";
import type { Doctor, Poli } from "../data/doctors";

interface DoctorResultsPageProps {
  complaint: string;
  matchedPoli: Poli | null; // poli hasil rekomendasi, boleh null
  doctors: Doctor[]; // daftar dokter yang mau ditampilkan
}

export function DoctorResultsPage({
  complaint,
  matchedPoli,
  doctors,
}: DoctorResultsPageProps) {
  // Tab: "today" = Tersedia Hari Ini, "all" = Semua Jadwal
  const [activeTab, setActiveTab] = useState<"today" | "all">("today");

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* HEADER SEDERHANA */}
      <header className="w-full bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Kalau belum ada logo, bisa pakai text dulu */}
            <span className="text-sm font-semibold text-slate-900">
              RSIA Galeri Candra
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Masuk
            </button>
            <button className="px-4 py-1.5 rounded-md bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1d4ed8]">
              Daftar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* BAR PENCARIAN DI ATAS */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center mb-6">
          <div className="flex-1">
            <input
              type="text"
              className="w-full border border-slate-200 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={complaint}
              readOnly
            />
          </div>
          <button className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-6 py-2.5 rounded-md shadow-[0_10px_30px_rgba(37,99,235,0.35)]">
            <span className="text-base">🔍</span>
            Cari Dokter
          </button>
        </div>

        {/* HASIL YANG SESUAI */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <span className="text-[#2563EB] text-base">💙</span>
          <span>Hasil yang sesuai</span>
          {matchedPoli && (
            <span className="text-[#2563EB] font-medium">
              ‘{matchedPoli}’
            </span>
          )}
        </div>

        {/* BREADCRUMB */}
        <div className="text-[11px] text-slate-400 mb-3">
          Beranda <span className="mx-1">/</span>
          <span className="text-slate-500">Jadwal Dokter</span>
        </div>

        {/* TAB TERSEDIA HARI INI / SEMUA JADWAL */}
        <div className="flex items-center gap-6 text-sm mb-4 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("today")}
            className={`pb-1 ${
              activeTab === "today"
                ? "text-[#2563EB] font-semibold border-b-2 border-[#2563EB]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Tersedia Hari Ini
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-1 ${
              activeTab === "all"
                ? "text-[#2563EB] font-semibold border-b-2 border-[#2563EB]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Semua Jadwal
          </button>
        </div>

        {/* JUDUL SECTION */}
        <h1 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900 mb-5">
          Dokter Tersedia Hari Ini
        </h1>

        {/* LIST DOKTER */}
        {doctors.length === 0 ? (
          <div className="border border-slate-200 rounded-2xl px-6 py-10 text-sm text-slate-500 text-center">
            Tidak ada dokter yang sesuai dengan keluhan Anda.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {doctors.map((doctor) => (
              <DoctorResultCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

interface DoctorResultCardProps {
  doctor: Doctor;
}

function DoctorResultCard({ doctor }: DoctorResultCardProps) {
  return (
    <article className="bg-white rounded-[24px] border border-slate-200 shadow-[0_16px_40px_rgba(15,23,42,0.08)] px-6 py-5 flex gap-5 items-stretch">
      {/* FOTO */}
      <div className="flex-shrink-0">
        <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-100">
          <img
            src={doctor.photoUrl}
            alt={doctor.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* INFO */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm md:text-[15px] font-semibold text-slate-900">
              {doctor.name}
            </h2>
            <p className="mt-1 text-[11px] text-[#2563EB] font-semibold">
              Jadwal Hari Ini
            </p>
            <p className="mt-1 text-[11px] text-slate-600 leading-[16px]">
              {doctor.todaySlots[0]}
              <br />
              {doctor.todaySlots[1]}
            </p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 whitespace-nowrap mt-0.5">
            {doctor.poli}
          </p>
        </div>

        <div className="mt-4 flex gap-3 justify-end">
          <button className="border border-[#2563EB] text-xs font-medium text-[#2563EB] rounded-md px-4 py-1.5 bg-white hover:bg-blue-50">
            Detail
          </button>
          <button className="bg-[#2563EB] text-xs font-medium text-white rounded-md px-4 py-1.5 hover:bg-[#1d4ed8]">
            Janji Temu
          </button>
        </div>
      </div>
    </article>
  );
}
