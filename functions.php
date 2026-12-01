<?php
// functions.php — helper & query database

const URGENCY = ['urgent' => 'Urgent', 'important' => 'Important', 'normal' => 'Normal'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

// HTML escaping, membaca input user sebagai string 
function h($s): string {
    return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
}

// date format: 2024-06-30 → 30 June 2024
function formatDate(?string $iso): string {
    if (!$iso) return '-';
    [$y, $m, $d] = array_map('intval', explode('-', substr($iso, 0, 10)));
    return ($y && isset(MONTHS[$m - 1])) ? "$d " . MONTHS[$m - 1] . " $y" : '-';
}

// URL builder: index.php?view=shared&filter=done&task=3
function url(string $view = 'personal', string $filter = 'all', ?int $task = null, bool $new = false): string {
    $q = ['view' => $view];
    if ($filter !== 'all') $q['filter'] = $filter;
    if ($task) $q['task'] = $task;
    if ($new) $q['new'] = 1;
    return 'index.php?' . http_build_query($q);
}

// membuat hidden input untuk yang dikirim ke server saat submit form (view, filter, task)
function returnFields(string $view, string $filter, ?int $task = null): void {
    echo '<input type="hidden" name="view" value="' . h($view) . '">';
    echo '<input type="hidden" name="filter" value="' . h($filter) . '">';
    if ($task) echo '<input type="hidden" name="task" value="' . (int) $task . '">';
}

// flash message: menyimpan pesan di session dan menghapusnya
function flash(string $msg): void { $_SESSION['flash'] = $msg; }

function pullFlash(): ?string {
    $m = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $m;
}

// membuat query berdasarkan uid, view, filter
function getTasks(PDO $pdo, string $view, string $filter, int $uid): array {
    $sql = 'SELECT t.*, u.name AS owner FROM tasks t JOIN users u ON u.id = t.user_id WHERE ';
    $params = [];
    if ($view === 'shared') {
        $sql .= "t.visibility = 'shared'";
    } else {
        $sql .= "t.visibility = 'personal' AND t.user_id = :uid";
        $params['uid'] = $uid;
    }
    if ($filter === 'ongoing') $sql .= ' AND t.done = 0';
    if ($filter === 'done')    $sql .= ' AND t.done = 1';
    $stmt = $pdo->prepare($sql . ' ORDER BY t.due');
    $stmt->execute($params);
    return $stmt->fetchAll();
}

// Task bisa diakses jika shared, atau milik user sendiri
function getTask(PDO $pdo, int $id, int $uid): ?array {
    $stmt = $pdo->prepare("SELECT t.*, u.name AS owner FROM tasks t JOIN users u ON u.id = t.user_id
                           WHERE t.id = :id AND (t.visibility = 'shared' OR t.user_id = :uid)");
    $stmt->execute(['id' => $id, 'uid' => $uid]);
    return $stmt->fetch() ?: null;
}

// notifikasi reminder toast
function getReminders(PDO $pdo, int $uid): array {
    $stmt = $pdo->prepare('SELECT id, title, description, visibility, notify_at FROM tasks
                           WHERE user_id = :uid AND done = 0 AND notified = 0 AND notify_at IS NOT NULL');
    $stmt->execute(['uid' => $uid]);
    return array_map(fn($t) => [
        'id'          => (int) $t['id'],
        'title'       => $t['title'],
        'description' => $t['description'],
        'notify_at'   => date('Y-m-d\TH:i:s', strtotime($t['notify_at'])),
        'href'        => url($t['visibility'], 'all', (int) $t['id']),
    ], $stmt->fetchAll());
}

// File handling
const IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];

// Picture sent by script.js as a base64 data URL (camera capture, or a chosen file resized in the browser)
function handleDataUrl(?string $data): ?string {
    if (!$data) return null;

    $marker = ';base64,';
    $pos = strpos($data, $marker);
    if ($pos === false || strncmp($data, 'data:image/', 11) !== 0) {
        throw new RuntimeException('The image data is not valid.');
    }

    $bin = base64_decode(substr($data, $pos + strlen($marker)), true);
    if ($bin === false || $bin === '') throw new RuntimeException('The image data is not valid.');
    if (strlen($bin) > MAX_UPLOAD) throw new RuntimeException('The image must be 2 MB or smaller.');

    // trust the real content, not the label in the data URL
    $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($bin);
    if (!isset(IMAGE_TYPES[$mime])) throw new RuntimeException('The file must be an image (JPG, PNG, WEBP or GIF).');

    $name = bin2hex(random_bytes(8)) . '.' . IMAGE_TYPES[$mime];
    if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0755, true);
    if (file_put_contents(UPLOAD_DIR . $name, $bin) === false) throw new RuntimeException('Could not save the file.');
    return $name;
}

// Plain multipart upload (fallback when JavaScript is off)
function handleUpload(?array $file): ?string {
    if (!$file || $file['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($file['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Upload failed, please try again.');
    if ($file['size'] > MAX_UPLOAD) throw new RuntimeException('The image must be 2 MB or smaller.');

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if (!isset(IMAGE_TYPES[$mime])) throw new RuntimeException('The file must be an image (JPG, PNG, WEBP or GIF).');

    $name = bin2hex(random_bytes(8)) . '.' . IMAGE_TYPES[$mime];
    if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0755, true);
    if (!move_uploaded_file($file['tmp_name'], UPLOAD_DIR . $name)) {
        throw new RuntimeException('Could not save the file.');
    }
    return $name;
}

function deleteImage(?string $name): void {
    if ($name && is_file(UPLOAD_DIR . basename($name))) unlink(UPLOAD_DIR . basename($name));
}
