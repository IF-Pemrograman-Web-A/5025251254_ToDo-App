// script.js — theme, toast, camera/image, reminders, install (PWA), accessibility
// (CRUD itself is handled by PHP)

const THEME_KEY = 'do-it-theme';
const $ = (id) => document.getElementById(id);

// Menyimpan data reminder dan stream kamera yang sedang aktif.
let reminders = window.REMINDERS || [];
let cameraStream = null;

// Menampilkan pesan untuk membantu pengguna screen reader.
function announce(message) {
    const el = $('announcer');
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = message; }, 50);
}

// Theme
// Mengatur mode tampilan terang atau gelap dan menyimpan pilihannya.

function initTheme() {
    const sw = $('dark-mode-switch');
    if (!sw) return;
    sw.checked = document.documentElement.getAttribute('data-theme') === 'dark';
    sw.addEventListener('change', () => {
        const theme = sw.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
        announce(theme === 'dark' ? 'Dark mode on' : 'Dark mode off');
    });
}

// Toast
// Menampilkan notifikasi sementara atau notifikasi yang bisa ditutup pengguna.
// timeout = 0 keeps the toast until the user dismisses it (used for reminders)

function showToast(title, body, href, timeout = 0) {
    const region = $('toast-region');
    if (!region) return null;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<div class="toast-text"><strong></strong><span></span></div><div class="toast-actions"></div>';
    toast.querySelector('strong').textContent = title;
    toast.querySelector('span').textContent = body || '';

    const actions = toast.querySelector('.toast-actions');
    if (href) {
        const a = document.createElement('a');
        a.className = 'toast-btn';
        a.href = href;
        a.textContent = 'Open task';
        actions.appendChild(a);
    }

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-btn toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '\u00d7';
    toast.appendChild(close);

    region.appendChild(toast);
    if (timeout) setTimeout(() => toast.remove(), timeout);
    return toast;
}

// Image (Media Capture)
// Mengatur proses mengambil, mengunggah, menampilkan, dan menghapus gambar.

// Mengatur pesan status pada bagian gambar.
function setImageStatus(msg) {
    const el = $('image-status');
    if (el) el.textContent = msg || '';
}

// Menampilkan atau menyembunyikan preview gambar.
function setPreview(src) {
    const img = $('image-preview');
    if (src) {
        img.src = src;
        img.alt = 'Photo attached to this task';
    } else {
        img.removeAttribute('src');
        img.alt = '';
    }
    img.hidden = !src;
    $('btn-remove-image').hidden = !src;
}

// Menyimpan gambar baru ke hidden field untuk dikirim ke PHP.
function setNewImage(dataUrl) {
    $('image-data').value = dataUrl;
    $('remove-image').value = '';
    setPreview(dataUrl);
}

// Mengubah gambar menjadi format JPEG dengan ukuran maksimal 800px.
function toDataURL(source, w, h) {
    const scale = Math.min(1, 800 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
}

// Membuka kamera perangkat untuk mengambil foto.
async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setImageStatus('Camera not supported. Use "Upload" instead.');
        return;
    }
    if (cameraStream) {
        // already on: do not open a second stream (the first one would leak)
        $('btn-capture').focus();
        return;
    }
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        $('camera-video').srcObject = cameraStream;
        $('camera-video').hidden = false;
        $('btn-capture').hidden = false;
        setImageStatus('Camera is on. Press Capture.');
        $('btn-capture').focus();
    } catch (e) {
        console.error(e);
        setImageStatus('Could not open the camera. Use "Upload" instead.');
    }
}

// Mematikan kamera dan melepaskan semua track yang aktif.
function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop());
        cameraStream = null;
    }
    const video = $('camera-video');
    if (!video) return;
    video.srcObject = null;
    video.hidden = true;
    $('btn-capture').hidden = true;
}

// Mengambil foto dari kamera dan menyimpannya sebagai gambar tugas.
function capturePhoto() {
    const video = $('camera-video');
    if (!video.videoWidth) {
        setImageStatus('Camera is not ready yet. Try again.');
        return;
    }

    let captured = false;
    try {
        setNewImage(toDataURL(video, video.videoWidth, video.videoHeight));
        captured = true;
    } catch (e) {
        console.error(e);
    }

    // always release the camera after a capture attempt
    stopCamera();
    setImageStatus(captured
        ? 'Photo captured. Save the task to keep it.'
        : 'Could not capture the photo. Press Camera to try again.');
    $('btn-camera').focus();
}

// Memproses gambar yang diunggah dan mengubahnya menjadi JPEG.
function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = ''; // the picture travels in image_data instead
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        try {
            setNewImage(toDataURL(img, img.naturalWidth, img.naturalHeight));
            setImageStatus('Image added. Save the task to keep it.');
        } catch (err) {
            console.error(err);
            setImageStatus('Could not read that image.');
        }
        URL.revokeObjectURL(url);
    };
    img.onerror = () => {
        setImageStatus('That file is not a valid image.');
        URL.revokeObjectURL(url);
    };
    img.src = url;
}

// Menghapus gambar yang dipilih dari form tugas.
function removeImage() {
    $('image-data').value = '';
    $('remove-image').value = '1';
    setPreview(null);
    setImageStatus('Image removed. Save the task to apply this.');
    $('btn-camera').focus();
}

// Menghubungkan tombol kamera, upload, capture, dan remove dengan fungsinya.
function initImage() {
    const form = $('editor-form');
    if (!form) return;

    $('btn-camera').addEventListener('click', startCamera);
    $('btn-capture').addEventListener('click', capturePhoto);
    $('btn-upload').addEventListener('click', () => $('image-file').click());
    $('image-file').addEventListener('change', handleFile);
    $('btn-remove-image').addEventListener('click', removeImage);

    // release the camera when the form is sent, the page is hidden or closed
    form.addEventListener('submit', stopCamera);
    window.addEventListener('pagehide', stopCamera);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && cameraStream) {
            stopCamera();
            setImageStatus('Camera turned off because the page was hidden.');
        }
    });

    // Escape closes the camera
    form.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cameraStream) {
            stopCamera();
            setImageStatus('Camera closed.');
            $('btn-camera').focus();
        }
    });
}

// Notification permission
// Mengatur izin notifikasi browser dan menampilkan statusnya.

// Memperbarui informasi status izin notifikasi pada tampilan.
function updateNotifUI() {
    const btn = $('btn-enable-notif');
    const status = $('notif-status');
    if (!btn || !status) return;

    let text;
    let showButton = false;

    if (!('Notification' in window)) {
        text = 'System notifications are not supported in this browser. Reminders will appear inside the app.';
    } else if (Notification.permission === 'granted') {
        text = 'System notifications are on.';
    } else if (Notification.permission === 'denied') {
        text = 'System notifications are blocked in your browser settings. Reminders will appear inside the app.';
    } else {
        text = 'Reminders appear inside the app. Enable system notifications to also get them when this tab is in the background.';
        showButton = true;
    }

    btn.hidden = !showButton;
    if (status.textContent !== text) status.textContent = text;
}

// Meminta izin notifikasi setelah pengguna menekan tombol.
function initNotifications() {
    const btn = $('btn-enable-notif');
    if (!btn) return;
    updateNotifUI();

    btn.addEventListener('click', async () => {
        try {
            await Notification.requestPermission();
        } catch (e) {
            console.error(e);
        }
        updateNotifUI();
        $('notify-at').focus(); // the button is gone now, so move focus somewhere sensible
    });
}

// Reminders
// Memeriksa jadwal reminder dan menampilkan notifikasi ketika waktunya tiba.

// Menampilkan reminder melalui notifikasi aplikasi dan notifikasi sistem.
async function showReminder(t) {
    const title = 'Reminder: ' + t.title;
    const body = t.description || 'Your task is waiting.';

    // in-app notification: works without any permission
    showToast(title, body, t.href);

    // system notification (only when allowed)
    if ('Notification' in window && Notification.permission === 'granted') {
        const options = { body, tag: 'task-' + t.id, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
        try {
            const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
            if (reg) await reg.showNotification(title, options);
            else new Notification(title, options);
        } catch (e) {
            console.error(e);
        }
    }
}

// Mengecek reminder yang sudah jatuh tempo dan menandainya sebagai notified.
function checkReminders() {
    const now = Date.now();
    const due = reminders.filter(t => new Date(t.notify_at).getTime() <= now);
    if (!due.length) return;
    reminders = reminders.filter(t => !due.includes(t));
    due.forEach(t => {
        fetch('actions.php', { method: 'POST', body: new URLSearchParams({ action: 'notified', id: t.id }) }).catch(() => {});
        showReminder(t);
    });
}

// PWA: Install Button
// Mengatur proses instalasi aplikasi ke perangkat pengguna.

// Menyimpan event instalasi agar bisa dipanggil melalui tombol sendiri.
let deferredPrompt = null;

// Mengecek apakah aplikasi sudah berjalan dalam mode standalone.
const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// Memberikan petunjuk instalasi sesuai browser dan perangkat pengguna.
function installHelp() {
    if (window.isSecureContext === false) {
        return 'Installing needs HTTPS (or localhost). Open the app from a secure address and try again.';
    }
    const ua = navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) return 'Tap the Share button, then choose "Add to Home Screen".';
    if (/firefox/i.test(ua) && !/android/i.test(ua)) {
        return 'Firefox on desktop cannot install web apps. Open this page in Chrome or Edge to install it.';
    }
    if (/safari/i.test(ua) && !/chrome|chromium|crios|edg|android/i.test(ua)) {
        return 'In Safari, choose File > Add to Dock.';
    }
    return 'Open the browser menu and choose "Install app" (or "Add to Home screen"). Chrome and Edge also show an install icon in the address bar.';
}

// Menangkap event instalasi agar tombol instalasi dapat digunakan.
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();          // keep the event so our own button can trigger it
    deferredPrompt = e;
});

// Menangani kondisi ketika aplikasi berhasil diinstal.
window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const btn = $('btn-install');
    if (btn) btn.hidden = true;
    showToast('App installed', 'DO . IT! is now on your device.', null, 6000);
    announce('App installed');
});

// Mengatur tombol instalasi dan menjalankan proses install aplikasi.
function initInstall() {
    const btn = $('btn-install');
    if (!btn) return;

    // The button is always offered until the app is installed. With a native prompt available
    // it opens it; otherwise it explains how to install it in the current browser.
    const sync = () => { btn.hidden = isStandalone(); };
    sync();
    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) mq.addEventListener('change', sync);

    btn.addEventListener('click', async () => {
        if (!deferredPrompt) {
            showToast('Install DO . IT!', installHelp(), null, 12000);
            return;
        }
        const promptEvent = deferredPrompt;
        deferredPrompt = null; // a prompt can only be used once
        promptEvent.prompt();
        const { outcome } = await promptEvent.userChoice;
        announce(outcome === 'accepted' ? 'Installing app' : 'Install dismissed');
        if (outcome === 'accepted') btn.hidden = true;
    });
}

// Connection Status
// Mendeteksi perubahan koneksi internet dan menampilkan notifikasi.

// Menampilkan pemberitahuan ketika koneksi terputus atau kembali tersedia.
function initConnectionStatus() {
    const offline = () => {
        showToast('You are offline', 'Showing saved pages. Adding or editing tasks needs a connection.', null, 6000);
        announce('You are offline');
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', () => {
        showToast('Back online', 'Your connection is back.', null, 4000);
        announce('Back online');
    });
    if (!navigator.onLine) offline();
}

// Global Events
// Mengatur event global dan menjalankan seluruh inisialisasi aplikasi.

// Menangani tombol close pada semua notifikasi toast.
document.addEventListener('click', (e) => {
    const close = e.target.closest('.toast-close');
    if (close) close.closest('.toast').remove();
});

// Menjalankan seluruh fitur aplikasi setelah halaman selesai dimuat.
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initImage();
    initNotifications();
    initInstall();
    initConnectionStatus();

    // Menampilkan pesan hasil sementara dan mengumumkannya ke screen reader.
    document.querySelectorAll('.toast[data-auto]').forEach(t => {
        announce(t.querySelector('strong').textContent);
        setTimeout(() => t.remove(), 4000);
    });

    // Mendaftarkan service worker dan memeriksa reminder secara berkala.
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
    checkReminders();
    setInterval(checkReminders, 15000);
});
