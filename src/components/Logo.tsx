import React from "react";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <div className={`flex items-center ${className}`}>
      {/* Logo Image - tanpa lingkaran dan tanpa text */}
      <img
        src="/logo-rsia.png"
        alt="RSIA Galeri Candra"
        className="h-12 w-auto object-contain"
        onError={(e) => {
          // Fallback jika gambar tidak ditemukan - tampilkan logo sederhana
          const target = e.target as HTMLImageElement;
          target.style.display = "none";
          const parent = target.parentElement;
          if (parent) {
            parent.innerHTML = `
              <div class="h-12 w-12 flex items-center justify-center">
                <div class="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                  <span class="text-white text-xs font-bold">RS</span>
                </div>
              </div>
            `;
          }
        }}
      />
    </div>
  );
}
