---
RequestFeedback: false
---

# Rencana refactor frontend EPUB.ai

**Status:** Disetujui. Rencana ini khusus untuk repositori `base-landing`. Rencana proyek di root workspace tetap menjadi referensi terpisah.

## Kondisi saat ini

- Kesembilan `page.tsx` di `app/(root)` memakai `"use client"`. `app/layout.tsx` sudah berupa Server Component dan bisa menjadi titik awal untuk memindahkan render dan pengambilan data awal ke server.
- File terbesar adalah `novel-reader.tsx` (1.727 baris), landing page (603), detail proyek (497), `chunk-editor.tsx` (462), dan `chapter-list.tsx` (384). Settings (328), Library (323), dan `glossary-table.tsx` (302) juga melewati batas. `services/core/index.ts` (320) menggabungkan endpoint lintas fitur.
- Boilerplate sudah menunjukkan pola `Apis` → hook React Query → komponen. `services/todoService.ts` menyimpan contoh pola ini. Beberapa pemanggilan API dan pengelolaan query saat ini masih berada di auth provider atau route.
- Navbar menyembunyikan Projects, Library, New Translation, dan Features di bawah `md` tanpa menu pengganti. Tombol Workspace juga tersembunyi di bawah `sm`. Reader memiliki lebih banyak kontrol, jadi keterjangkauan tombolnya perlu dicek langsung pada layar sempit.

## 1. Pulihkan struktur dan pola API boilerplate

- Batasi setiap file komponen atau halaman `.tsx` milik aplikasi hingga 300 baris fisik, termasuk impor dan komentar. Jaga juga hook dan modul API baru di bawah batas yang sama. Pecah menurut tanggung jawab dan ulangi pengukuran setelah format. Gunakan komponen bersama yang sudah tersedia sebelum menambah komponen baru.
- Gunakan folder `components/module/<fitur>` dan `components/shared` yang sudah ada. Jadikan halaman sebagai komposisi bagian fitur. Pisahkan detail proyek menjadi header dan aksi, ringkasan job, serta bagian bab. Pisahkan Reader menjadi toolbar, konten bab, navigasi, dan panel seperti TOC, pencarian, bookmark, preferensi, ilustrasi, serta ekspor. Pisahkan state Reader sesuai fitur, misalnya navigasi bab dan preferensi.
- Simpan fungsi HTTP bertipe dan query key di modul khusus per domain. Pertahankan konvensi `useGet…` dan `use…` di file layanan atau hook per domain seperti `projectService.ts` dan `readerService.ts`. Bagi `services/core/index.ts` per domain secara bertahap dan pertahankan ekspor `Apis` selama migrasi agar pemanggil lama tetap bekerja.
- Jalankan pemanggilan API browser melalui hook dan fungsi HTTP melalui layanan. Gunakan contoh `todoService.ts` sebagai acuan penamaan dan struktur. Ambil status pending dari mutasi terkait agar kontrol lain tetap bisa digunakan. Pertahankan dialog dan keputusan interaksi spesifik di komponen. Server Component memanggil fungsi layanan server biasa.

## 2. Pindahkan render dan data awal ke server secara bertahap

| Layar                                              | Di server                                                                                  | Di browser                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Landing dan halaman proyek baru                    | Konten statis, shell halaman, dan metadata                                                 | Simulasi animasi, formulir, pilihan file, dan progres upload                          |
| Projects dan Library                               | Daftar awal sesuai sesi, filter atau paginasi berbasis URL bila sesuai                     | Interaksi kartu, mutasi, dan kontrol yang perlu respons langsung                      |
| Detail proyek, settings, glosarium, dan editor bab | Header dan data awal proyek, bab, job, glosarium, atau pengaturan sesuai kebutuhan halaman | Progres job real-time, penyuntingan, seleksi bab, dialog, dan mutasi                  |
| Reader                                             | Shell, metadata yang aman, daftar bab, dan data awal bab yang diperlukan                   | Navigasi baca, keyboard, posisi baca, tema, pencarian interaktif, bookmark, dan panel |

- Ubah landing lebih dulu karena datanya publik. Pertahankan bagian animasi sebagai Client Component. Untuk rute privat, mulai dengan satu vertical slice di `/projects` sebelum menerapkan pola yang sama ke rute lain. Letakkan batas `"use client"` sedekat mungkin dengan kontrol yang interaktif. Gunakan mekanisme `loading.tsx`, `error.tsx`, dan `not-found.tsx` sesuai kebutuhan route.
- **Syarat untuk rute privat:** `AuthProvider` aktif masuk melalui API FastAPI dan membaca token dari `localStorage`, meskipun ada konfigurasi Better Auth. Usulkan Route Handler Next untuk login, guest, dan logout dengan cookie sesi `HttpOnly`, `SameSite` dan `Secure` di produksi. Next membaca cookie per request dan meneruskan Bearer ke FastAPI melalui layanan khusus server. FastAPI tetap memvalidasi token dan pemilik proyek. Mutasi berbasis cookie memerlukan validasi origin dan perlindungan CSRF yang sesuai.
- Pertahankan identitas sesi lama, terutama proyek milik guest. Pada request pertama ke rute privat tanpa cookie, tampilkan status pemulihan sesi dan jalankan komponen migrasi di URL yang sama. Komponen ini mengirim token lama ke Route Handler yang memvalidasinya ke FastAPI. Setelah cookie dibuat, hapus token browser dan jalankan `router.refresh()` agar deep link dirender ulang oleh server. Buat sesi guest baru bila token lama tidak ada atau dinyatakan invalid. Saat backend tidak tersedia, tampilkan opsi coba lagi dan pertahankan token lama. Gunakan profil yang diperoleh server untuk menginisialisasi status Navbar. Jangan simpan token di props, payload RSC, atau cache React Query.
- Gunakan `no-store` untuk data privat. Bila data awal juga dipakai React Query, gunakan query key yang sama dan isi query dari data server agar fetch awal tidak langsung terduplikasi. Bersihkan cache saat identitas berubah. Pisahkan penanganan sesi kedaluwarsa, proyek tidak ditemukan, dan backend sedang gagal.
- Gunakan Route Handler same-origin untuk permintaan browser yang membutuhkan sesi server. Untuk upload EPUB/PDF, cover, ilustrasi privat, dan unduhan EPUB/TBX/TMX, uji batas deployment, progres upload, streaming, tipe konten, dan nama berkas sebelum migrasi tiap endpoint. Jika proxy Next tidak memenuhi batas ukuran atau durasi, pertahankan jalur yang berfungsi sampai tersedia transport yang kompatibel dengan sesi baru. Socket.IO saat ini membuka koneksi tanpa Bearer. Verifikasi subscribe, reconnect, cleanup, dan fallback progres setelah perubahan sesi. Jika koneksi produksi membutuhkan autentikasi tambahan, validasi mekanismenya sebelum memindahkan jalur progres.
- Untuk Reader, kirim snapshot awal bertipe berisi metadata, daftar bab, dan bab awal yang diizinkan. Gunakan satu pemilik state untuk bab aktif, mode baca/edit, dan panel aktif. Simpan input sementara seperti kata kunci dan draf edit di panel yang menggunakannya. Verifikasi deep link bab, posisi baca, dan sinkronisasi setelah mutasi ketika panel dipisah.

## 3. Kembalikan akses ke navigasi dan aksi di ponsel

- Sediakan tombol menu berlabel yang tetap terlihat pada layar kecil. Gunakan daftar tautan yang sama untuk desktop dan menu mobile. Buat Projects atau Workspace, Library, New Translation, dan Features bisa diakses dari menu. Pada layar tersempit, prioritaskan logo dan tombol menu di header. Masukkan status akun, login/logout, dan tema ke dalam menu agar header tetap muat untuk guest maupun superadmin.
- Periksa detail proyek, Library, dan Reader per status proyek dan mode baca/edit. Biarkan aksi utama seperti membuka Reader atau berpindah bab mudah dijangkau. Tempatkan aksi tambahan dalam menu yang jelas bila toolbar penuh. Verifikasi akses ke Settings, glosarium, job controls, pencarian, TOC, bookmark, ilustrasi, dan ekspor ketika fitur tersebut tersedia untuk pengguna.
- Uji label tombol ikon, fokus keyboard, penutupan menu, target sentuh, dan akses tombol pada viewport 320, 375, 390, dan 768 px serta desktop. Pastikan aksi tetap dapat dijangkau tanpa scroll horizontal pada halaman.

## Urutan pengerjaan dan verifikasi

1. **Navigasi dan fondasi.** Catat aksi per layar, perbaiki navbar mobile, lalu pecah landing sambil memindahkan konten statisnya ke server. Verifikasi bahwa tautan, tema, login, dan tampilan desktop tetap berfungsi.
2. **Sesi dan satu rute percontohan.** Uji pola sesi Next dan pengambilan data pada `/projects` untuk guest baru, guest lama, dan superadmin. Buktikan daftar awal dirender oleh server saat sesi valid, tidak ada fetch awal ganda, dan data sesi lain tidak terbawa setelah pergantian akun.
3. **Migrasi per fitur.** Lanjutkan ke Library, detail proyek, settings, glosarium, editor bab, lalu Reader. Verifikasi alur buat proyek dan upload, mulai dan lanjutkan job, pemantauan progres, penyuntingan, ilustrasi, dan unduhan setelah setiap tahap terkait. Uji kegagalan backend dan pemulihan koneksi.
4. **Pemeriksaan akhir.** Jalankan `pnpm check-types` dan `pnpm build` di `base-landing`, lalu periksa ulang jumlah baris file dan alur mobile. Bandingkan request awal dan penerapan batas server/client sebelum dan sesudah. Refactor selesai ketika seluruh halaman memakai Server Component sebagai titik masuk, data yang bisa dimuat di server tampil dengan sesi valid, dan tiap aksi yang tersedia bagi pengguna bisa dijangkau di ponsel.

Referensi Next.js 15. [Server dan Client Components](https://nextjs.org/docs/15/app/getting-started/server-and-client-components) · [Cookies](https://nextjs.org/docs/15/app/api-reference/functions/cookies)

## Verifikasi implementasi

- `pnpm check-types` dan `pnpm build` lulus. Build mengklasifikasikan landing sebagai halaman statis dan rute workspace sebagai halaman dinamis. File TypeScript terpanjang berisi 293 baris.
- Uji HTTP dan Chrome headless terhadap build produksi lulus dengan backend tiruan. Cakupannya meliputi pemulihan sesi lama dari deep link, guest dan login admin, logout, pemisahan data SSR antar sesi, Reader SSR, upload multipart, dan unduhan EPUB. Projects dan Reader diuji pada 320 px, Reader juga pada 375, 390, dan 768 px. Menu mobile, dialog login, akses Library dan New Translation, Escape, dan navigasi desktop juga diperiksa.
- Worker FastAPI/Celery dan Socket.IO dengan backend aktif belum diverifikasi dalam pengujian ini.
