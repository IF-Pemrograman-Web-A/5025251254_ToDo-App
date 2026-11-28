# DO . IT! — Todo App

Aplikasi todo berbasis web yang bisa dipakai bersama. Setiap user punya daftar task **Personal**, dan ada daftar **Shared** yang bisa dilihat semua user. Aplikasi ini juga berjalan sebagai **Progressive Web App (PWA)**: bisa di-install dan tetap bisa dibuka saat offline.

## Identitas

| | |
|---|---|
| **Nama** | Salsabila Shafdelarosa |
| **NRP** | 5025251254 |
| **Kelas** | Pemrograman Web A |

## Preview

> **[ SCREENSHOT ]** Tampilan utama (menu Personal, ada beberapa task, satu task terbuka di panel kanan).
> Simpan sebagai `screenshots/01-home-personal.png`, lalu hapus kotak ini.

![Halaman utama menu Personal](screenshots/01-home-personal.png)

> **[ SCREENSHOT ]** Tampilan di layar HP (lebar sempit, sidebar menjadi bar di atas).
> Simpan sebagai `screenshots/02-mobile.png`, lalu hapus kotak ini.

![Tampilan mobile](screenshots/02-mobile.png)

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Backend | PHP (PDO), session |
| Database | MySQL / MariaDB |
| Frontend | HTML, CSS, JavaScript (tanpa framework) |
| Font | Poppins (Google Fonts) |
| PWA | Web App Manifest, Service Worker, Cache Storage |
| Penyimpanan di browser | `localStorage` (hanya untuk tema terang/gelap) |
| API browser | Media Capture (`getUserMedia`), Notification, Service Worker |

## Fitur

### 1. Manajemen task (CRUD)

Tambah, lihat, ubah, dan hapus task. Setiap task punya nama, deskripsi, tanggal tenggat, tingkat urgensi (`Urgent`, `Important`, `Normal`), waktu pengingat (opsional), dan gambar (opsional). Task bisa dicentang sebagai selesai, dan daftar bisa difilter menjadi **All**, **Ongoing**, atau **Done**.

> **[ SCREENSHOT ]** Form **Add New Task** yang sedang diisi.
> Simpan sebagai `screenshots/03-add-task.png`, lalu hapus kotak ini.

![Form tambah task](screenshots/03-add-task.png)

> **[ SCREENSHOT ]** Panel **Task Details** dari task yang sudah ada (data terisi, ada tombol Delete dan Save).
> Simpan sebagai `screenshots/04-task-details.png`, lalu hapus kotak ini.

![Detail task](screenshots/04-task-details.png)

> **[ SCREENSHOT ]** Daftar dengan filter **Ongoing** atau **Done** aktif (tunjukkan tombol filter yang terpilih).
> Simpan sebagai `screenshots/05-filter.png`, lalu hapus kotak ini.

![Filter task](screenshots/05-filter.png)

### 2. Menu Personal dan Shared (multi-user)

Sidebar punya dua menu. **Personal** hanya menampilkan task milik user yang sedang masuk. **Shared** menampilkan task yang ditandai shared oleh siapa pun, lengkap dengan nama pembuatnya. User dipilih lewat dropdown **Signed in as** (login sederhana berbasis session, dengan tiga user contoh: Shafa, Budi, dan Citra).

Aturan akses:
- Task personal hanya bisa dilihat dan diubah pembuatnya.
- Task shared bisa dilihat, diubah, dan dicentang semua user.
- Hanya pembuat yang bisa **menghapus** task dan mengubah **visibility**-nya.

> **[ SCREENSHOT ]** Menu **Shared** (tunjukkan nama pembuat di kartu task).
> Simpan sebagai `screenshots/06-shared.png`, lalu hapus kotak ini.

![Menu Shared](screenshots/06-shared.png)

> **[ SCREENSHOT ]** Dropdown **Signed in as** setelah ganti ke user lain (daftar Personal berbeda dari user sebelumnya).
> Simpan sebagai `screenshots/07-switch-user.png`, lalu hapus kotak ini.

![Ganti user](screenshots/07-switch-user.png)

### 3. Gambar pada task (Media Capture dan upload)

Setiap task bisa diberi gambar, lewat **Camera** (mengambil foto langsung memakai Media Capture API) atau **Upload** (memilih file). Gambar diperkecil di browser (maksimal 800 px), lalu divalidasi di server: hanya JPG, PNG, WEBP, dan GIF, maksimal 2 MB, jenis file dicek dari isinya, dan nama file diacak. Database hanya menyimpan nama file, sedangkan filenya ada di folder `uploads/`.

> **[ SCREENSHOT ]** Form task yang sudah berisi gambar (pratinjau tampil, tombol Remove muncul).
> Simpan sebagai `screenshots/08-image.png`, lalu hapus kotak ini.

![Gambar pada task](screenshots/08-image.png)

### 4. Pengingat (reminder)

Isi **Notification Time** pada task. Saat waktunya tiba dan halaman sedang terbuka, muncul toast di pojok layar dengan tombol **Open task**. Kalau user mengizinkan lewat tombol **Enable system notifications**, notifikasi sistem juga ditampilkan. Izin notifikasi hanya diminta saat tombol itu ditekan. Pengingat hanya berlaku untuk pembuat task.

> **[ SCREENSHOT ]** Toast pengingat yang muncul (dan/atau notifikasi sistem).
> Simpan sebagai `screenshots/09-reminder.png`, lalu hapus kotak ini.

![Pengingat](screenshots/09-reminder.png)

### 5. Dark mode

Tombol di header mengganti tema terang dan gelap. Pilihan disimpan di `localStorage`, dan dipasang sebelum halaman tampil supaya layar tidak berkedip.

> **[ SCREENSHOT ]** Tampilan **dark mode**.
> Simpan sebagai `screenshots/10-dark-mode.png`, lalu hapus kotak ini.

![Dark mode](screenshots/10-dark-mode.png)

### 6. Aksesibilitas

- Semua fitur bisa dipakai dengan keyboard, dengan indikator fokus yang jelas, serta link **Skip to content**.
- Pesan hasil aksi (toast) dan perubahan status diumumkan ke screen reader lewat `aria-live`.
- Semua input punya label, dan tombol yang hanya berisi ikon punya nama aksesibel.
- Warna dan kontras disesuaikan untuk tema terang dan gelap, dan animasi dimatikan untuk pengguna yang memilih *reduced motion*.
- Target sentuh tombol minimal 44 px.

## PWA (Progressive Web App)

### Manifest dan ikon

`manifest.webmanifest` berisi nama, `start_url`, `display: standalone`, warna tema, dan tiga ikon (192 px, 512 px, dan maskable 512 px) di folder `icons/`. Manifest ditautkan dari `header.php`.

> **[ SCREENSHOT ]** DevTools, tab **Application > Manifest** (tunjukkan nama, ikon, dan tidak ada error).
> Simpan sebagai `screenshots/11-manifest.png`, lalu hapus kotak ini.

![Manifest](screenshots/11-manifest.png)

### Service Worker dan strategi caching

Service worker (`sw.js`) melakukan **precache** untuk app shell dan halaman offline saat di-install, lalu memilih strategi sesuai jenis resource:

| Resource | Strategi | Alasan |
|---|---|---|
| `offline.html`, CSS, JS, manifest, ikon | **Precache** saat install | Wajib tersedia saat offline |
| Halaman PHP (`index.php`, ...) | **Network-first**, lalu cache, lalu `offline.html` | Data harus terbaru, tapi tetap bisa dibuka saat offline |
| Ikon dan foto upload | **Cache-first** | Jarang berubah |
| CSS, JS, manifest | **Stale-while-revalidate** | Cepat dari cache, diperbarui di belakang layar |
| Google Fonts (CSS) | **Stale-while-revalidate** | Cepat, tetap bisa diperbarui |
| Google Fonts (file font) | **Cache-first** | Tidak berubah |

Cache lama dihapus otomatis saat versi service worker dinaikkan (`VERSION` di `sw.js`).

> **[ SCREENSHOT ]** DevTools, tab **Application > Service Workers** (status *activated and running*).
> Simpan sebagai `screenshots/12-service-worker.png`, lalu hapus kotak ini.

![Service Worker](screenshots/12-service-worker.png)

> **[ SCREENSHOT ]** DevTools, tab **Application > Cache Storage** (tunjukkan isi `do-it-precache-v4` dan `do-it-runtime-v4`).
> Simpan sebagai `screenshots/13-cache-storage.png`, lalu hapus kotak ini.

![Cache Storage](screenshots/13-cache-storage.png)

### Mode offline

Saat offline, halaman yang pernah dibuka tetap tampil dari cache, dan toast **You are offline** muncul. Halaman yang belum pernah dibuka, atau pengiriman form (simpan, hapus, centang), menampilkan halaman `offline.html`.

> **[ SCREENSHOT ]** Aplikasi tetap tampil saat **Offline** diaktifkan (tunjukkan toast dan centang Offline di DevTools).
> Simpan sebagai `screenshots/14-offline-cached.png`, lalu hapus kotak ini.

![Offline, halaman dari cache](screenshots/14-offline-cached.png)

> **[ SCREENSHOT ]** Halaman `offline.html` (buka alamat yang belum pernah dikunjungi saat Offline aktif).
> Simpan sebagai `screenshots/15-offline-page.png`, lalu hapus kotak ini.

![Halaman offline](screenshots/15-offline-page.png)

### Tombol Install

Tombol **Install** di header membuka prompt instalasi bawaan browser. Kalau browser tidak menyediakannya (misalnya Firefox desktop, Safari, atau bukan HTTPS), tombol menampilkan petunjuk instalasi manual. Tombol hilang kalau aplikasi sudah terpasang.

> **[ SCREENSHOT ]** Tombol **Install** di header, dan/atau aplikasi yang sudah ter-install dan terbuka di jendela sendiri.
> Simpan sebagai `screenshots/16-install.png`, lalu hapus kotak ini.

![Install](screenshots/16-install.png)

## Struktur database

File `data.sql` membuat database `todo_app` beserta data contoh.

**`users`**: `id`, `name`

**`tasks`**: `id`, `user_id` (foreign key ke `users`, `ON DELETE CASCADE`), `title`, `description`, `due`, `urgency` (`urgent` / `important` / `normal`), `visibility` (`personal` / `shared`), `done`, `image`, `notify_at`, `notified`, `created_at`

> **[ SCREENSHOT ]** phpMyAdmin, struktur atau isi tabel `tasks`.
> Simpan sebagai `screenshots/17-database.png`, lalu hapus kotak ini.

![Struktur database](screenshots/17-database.png)

## Struktur folder

```text
todo-app/
├── index.php               # halaman utama, menyusun semua modul
├── actions.php             # memproses Create, Update, Delete, toggle (POST)
├── config.php              # konfigurasi, koneksi database, session
├── functions.php           # helper dan query database
├── header.php              # bagian atas halaman (head, header)
├── menu-bar.php            # sidebar: menu Personal/Shared, ganti user
├── content.php             # panel kiri: daftar task
├── editor.php              # panel kanan: detail / form task
├── footer.php              # toast, data reminder, memuat script.js
├── data.sql                # struktur database dan data contoh
├── style.css               # seluruh tampilan (tema terang/gelap)
├── script.js               # tema, kamera, reminder, install, status koneksi
├── sw.js                   # service worker
├── manifest.webmanifest    # manifest PWA
├── offline.html            # halaman cadangan saat offline
├── icons/                  # ikon aplikasi (192, 512, maskable)
├── uploads/                # foto task (dibuat otomatis)
└── screenshots/            # gambar untuk README ini
```

## Cara menjalankan

1. Pasang **XAMPP** (atau server PHP + MySQL lain), lalu nyalakan **Apache** dan **MySQL**.
2. Salin folder proyek ke `htdocs/` (misalnya `htdocs/todo-app/`).
3. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`), pilih tab **Import**, lalu impor file `data.sql`. Perhatian: file ini menghapus dan membuat ulang tabel, jadi semua data lama hilang.
4. Cek `config.php`. Pengaturan bawaannya cocok untuk XAMPP (`root` tanpa password). Sesuaikan kalau pengaturan MySQL-mu berbeda.
5. Buka `http://localhost/todo-app/` di browser.

Kebutuhan: PHP 7.4 atau lebih baru (disarankan 8.x) dengan ekstensi `pdo_mysql` dan `fileinfo`, serta MySQL atau MariaDB.

Catatan untuk PWA: service worker dan tombol Install hanya berfungsi lewat `localhost` atau HTTPS. Kalau perubahan CSS/JS tidak langsung terlihat saat pengembangan, buka DevTools > Application > Service Workers, centang **Update on reload**, atau klik **Unregister**.

