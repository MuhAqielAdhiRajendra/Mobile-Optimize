# PJL Slop Simulator: optimasi untuk HP entry level

Modifikasi tidak resmi dari **PJL Slop Simulator** buatan **[olkimolly](https://github.com/olkimolly)**, game simulasi penjaga perlintasan kereta. Fokusnya satu: FPS yang lebih stabil di HP entry level, dengan gambar yang tetap jelas.

**[Main versi optimasi HP](https://muhaqieladhirajendra.github.io/Mobile-Optimize/)** (unduh sekitar 41 MB) atau **[main versi resmi](https://pjlslopsimulator.pages.dev/)**

Halaman versi optimasi mengambil kode dan aset langsung dari server resmi olkimolly, lalu menempelkan optimasinya di browser. Kalau game resminya diperbarui dan tempelannya tidak cocok lagi, halaman itu akan mengarahkan ke versi resmi.

## Changelog

### 1 Januari 2027: disesuaikan dengan versi asli terbaru

Penyesuaian ke versi asli:

- Optimasi dipasang ulang di versi game terbaru dari olkimolly (`index-Buijt-75.js`, menggantikan `index-DgpOG44F.js`).
- Isi baru dari olkimolly ikut terbawa, termasuk anomali malam: telepon dari pos sendiri, pocong di palang, barisan di sisi timur, dan radio yang menyala sendiri.
- Paket ringan sekarang sekitar 41 MB (sebelumnya 34 MB), mengikuti versi asli.
- Optimasi sekarang mencari sendiri nama variabel di kode game, jadi pembaruan kecil dari olkimolly tidak langsung membuatnya rusak.

Yang dioptimasi:

- Bahan polos digabung dan pantulan langit disederhanakan.
- Ujung jalan ditutup kabut, dan benda di baliknya tidak digambar.
- Batas FPS (Otomatis, 20, 30, 60) dan Anti-aliasing (Mati, 2x, 4x) di Pengaturan, langsung berlaku.
- Mutu yang cocok diingat untuk pembukaan berikutnya.

### 31 Desember 2026: versi pertama

- Optimasi pertama di atas paket ringan resmi, dan pengukuran di itel A300+ serta vivo X70 Pro.

## Disklaimer

Niat saya sebenarnya cuma satu: ingin pemain dengan HP entry level juga bisa main dengan FPS yang stabil, walaupun memang susah.

- Ini proyek penggemar, **bukan versi resmi**, dan tidak dibuat atau didukung oleh olkimolly.
- Game, model, tekstur, suara, dan kode aslinya milik olkimolly dan pemilik masing-masing. Aset dan kode asli game **tidak disertakan** di sini.
- Proyek ini tidak dijual dan tidak dimaksudkan untuk menyaingi versi resmi.
- Hasilnya **belum sempurna**. FPS stabil belum tercapai di semua HP, lihat [Hasil ukur](#hasil-ukur).
- Kalau olkimolly keberatan, silakan buka *issue* dan repo ini akan saya sesuaikan atau turunkan.

## Apa yang membuatnya lebih ringan

Dasarnya adalah paket ringan resmi (sekitar 41 MB), yang sudah punya penurun mutu otomatis buatan olkimolly. Di atasnya ditambahkan:

| Teknik | Penjelasan |
|---|---|
| **Bahan polos digabung** | Warna, kekasaran, dan kadar logam dipindah ke titik model, sehingga banyak benda bisa digambar sekaligus. Di itel, perintah gambar turun dari sekitar 550 menjadi 400 per frame. |
| **Pantulan langit disederhanakan** | Permukaan kasar memakai ulang cahaya sekitar, jadi hitungan per piksel lebih sedikit. |
| **Ujung jalan ditutup kabut** | Jalan raya memudar di jarak 44 sampai 62 meter. |
| **Benda di balik kabut tidak digambar** | Bangunan dan kendaraan yang lebih jauh dari 64 meter dilewati. Arah rel tidak dipotong, jadi kereta tetap terlihat dari jauh. |
| **Bahan kusam untuk HP yang berat** | Kalau mutu sudah paling rendah dan FPS masih kurang, kilau dan tonjolan permukaan dimatikan mulai pembukaan berikutnya. |

## Apa yang baru

- **Batas FPS** di Pengaturan: Otomatis, 20, 30, atau 60. Otomatis memakai 30, lalu turun ke 20 kalau HP tidak kuat. FPS yang rata terasa lebih enak daripada FPS yang naik turun.
- **Anti-aliasing** di Pengaturan: Mati, 2x, atau 4x. Bawaannya 4x seperti versi resmi, dan Mati paling ringan.
- **Pengaturan langsung berlaku.** Mengganti mutu, batas FPS, atau anti-aliasing mengembalikan resolusi penuh, lalu game mencari lagi mutu yang cocok.
- **Mutu yang cocok diingat**, jadi pembukaan berikutnya tidak mencari dari awal.
- **Waktu game tidak ikut melambat** saat FPS sedikit di bawah 20.
- **Batas jalan.** Pemain berhenti sebelum masuk kabut. Kampung di sisi timur tetap bisa didatangi.
- **Alat ukur `?ukur`** untuk mencari bagian mana yang paling berat di HP asli.

## Hasil ukur

| HP | Paket ringan resmi | Dengan optimasi ini |
|---|---|---|
| itel A300+ (Mali-G52 MC2) | 12 sampai 17 FPS | 14 sampai 20 FPS |
| vivo X70 Pro (Mali-G77) | 35 sampai 39 FPS | belum diukur |

Catatan:

- Semua angka diukur di versi game 31 Desember 2026. Angka itel diambil **sebelum** Batas FPS, Anti-aliasing, dan kabut versi terakhir ditambahkan. Fitur itu baru lulus uji di laptop.
- FPS naik turun antar-percobaan, jadi anggap ini kisaran, bukan jaminan.
- Kenapa susah: di itel yang menjadi batas adalah kemampuan GPU mengolah piksel. Mengurangi perintah gambar saja hampir tidak menaikkan FPS.

Di itel, beberapa percobaan memangkas waktu per frame sebesar ini:

| Percobaan | Penghematan |
|---|---|
| Resolusi setengah | 19% |
| Anti-aliasing mati | 12% |
| Bahan kusam | 10% |

**Saran untuk HP entry level:** Mutu gambar Ringan, Batas FPS Otomatis, Anti-aliasing Mati. Kalau tepi benda terlalu bergerigi, coba 2x.

## Menjalankan sendiri di laptop

Hanya perlu kalau mau mengubah kode atau memakai alat ukur.

Perlu Node.js 20.11 ke atas dan salinan paket ringan resmi di `hp-ringan/asal/`, terakhir dicoba dengan `assets/index-Buijt-75.js`. Kalau kode resminya berubah terlalu banyak, server berhenti dan menyebut tempelan mana yang tidak cocok.

```
cd hp-ringan
npm run hp
```

Buka alamat yang tampil dari HP di Wi-Fi yang sama.

| Alamat | Isi |
|---|---|
| `/` | Dengan optimasi |
| `/?asli` | Kode resmi tanpa perubahan, untuk pembanding |
| `/?panjang` | Dengan optimasi, tetapi jalan tidak dipotong |
| `/?ukur` | Alat ukur FPS; hasilnya masuk ke `hp-ringan/hasil/` |

## Isi repo

- `hp-ringan/ringan.js`: semua optimasi dan menu baru.
- `hp-ringan/server.js`: server lokal yang menempelkan optimasi ke kode resmi.
- `hp-ringan/ukur.js`: alat ukur di HP.
- `hp-ringan/uji-*.py`: uji otomatis dengan Playwright.
- `hp-ringan/hasil/`: hasil ukur dari HP asli.
- `PRD.md`: catatan target, hasil, dan langkah berikutnya. Bagian 9 khusus HP.
- `index.html`: halaman main versi optimasi. Halaman tautan asli olkimolly ada di riwayat commit.

## Kredit

- Game asli: [olkimolly](https://github.com/olkimolly/pjlslopsimulator). Kredit lengkap aset ada di halaman Kredit dalam game.
- Optimasi HP: [MuhAqielAdhiRajendra](https://github.com/MuhAqielAdhiRajendra), dibantu Claude Code.

Game aslinya tidak mencantumkan lisensi, jadi repo ini juga tidak memberi izin apa pun atas karya aslinya.
