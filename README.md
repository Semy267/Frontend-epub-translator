# AI EPUB Translator — Frontend UI

Aplikasi web antarmuka untuk **AI EPUB Translator**, dibangun menggunakan **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Shadcn UI**, dan **TanStack Query**.

---

## Fitur Utama

- **Manajemen EPUB:** Upload _drag & drop_, inspeksi metadata buku, dan daftar struktur _chapter_.
- **Konfigurasi Translasi:** Pilihan bahasa sumber/tujuan (misalnya Inggris ➔ Indonesia), instruksi gaya bahasa, serta mode hasil (`Replace` atau `Bilingual`).
- **Glosarium & Terminologi:** Tambah, ubah, hapus, dan aktif/nonaktifkan istilah khusus agar terjemahan tetap konsisten.
- **Progres Real-Time:** Pembaruan progres translasi secara langsung melalui WebSocket (**Socket.IO**) dengan _fallback polling_.
- **Pratinjau & Revisi Chapter:** Perbandingan teks asli vs hasil terjemahan per _chapter/chunk_.
- **Ekspor EPUB:** Mengunduh file `.epub` hasil terjemahan yang strukturnya tetap terjaga.
- **Autentikasi & Mode Tamu:** Integrasi **Better Auth** dengan dukungan mode akun maupun _guest demo_.

---

## Tech Stack

- **Framework:** Next.js (App Router, React 19, TypeScript)
- **Data Fetching & State:** TanStack Query, Axios, Zustand
- **UI & Styling:** Shadcn UI, Tailwind CSS, Lucide React
- **Real-Time & Auth:** Socket.IO Client, Better Auth

---

## Pengembangan Lokal (_Local Development_)

### 1. Install Dependensi

```bash
pnpm install
```

### 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Pastikan variabel berikut sesuai dengan backend lokal kamu:

```env
NEXT_PUBLIC_API_BASE=http://localhost:8000
BETTER_AUTH_SECRET=isi_dengan_secret_key_minimal_32_karakter
BETTER_AUTH_URL=http://localhost:3000
```

### 3. Jalankan Server Development

```bash
pnpm dev
```

Buka **http://localhost:3000** di browser.

---

## Deployment ke Vercel

1. Push repository ke GitHub (`Semy267/Frontend-epub-translator`).
2. Buka [Vercel Dashboard](https://vercel.com/new) ➔ **Add New Project** ➔ Import repository ini.
3. Pada **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_API_BASE` = URL backend Railway kamu (tanpa `/` di akhir)
   - `BETTER_AUTH_SECRET` = secret key random minimal 32 karakter
   - `BETTER_AUTH_URL` = URL domain Vercel frontend kamu
4. Klik **Deploy**.
