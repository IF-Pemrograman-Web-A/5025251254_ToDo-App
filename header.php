<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DO . IT! Todo App</title>

    <!-- PWA -->
    <link rel="manifest" href="manifest.webmanifest">
    <meta name="theme-color" content="#d4f24a">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="DO . IT!">
    <link rel="icon" type="image/png" href="icons/icon-192.png">
    <link rel="apple-touch-icon" href="icons/icon-192.png">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">

    <!-- apply the theme before first paint so the page does not flash -->
    <script>try { document.documentElement.setAttribute('data-theme', localStorage.getItem('do-it-theme') || 'light'); } catch (e) {}</script>
</head>

<body>
    <a class="skip-link" href="http://localhost/todo-app/index.php?view=personal&new=1">Skip to content</a>

    <header>
        <div class="main-header">
            <!-- shown by script.js unless the app is already installed -->
            <button type="button" class="btn-install" id="btn-install" aria-label="Install app" hidden>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M12 3v12"/>
                    <path d="M7 11l5 5 5-5"/>
                    <path d="M5 21h14"/>
                </svg>
                <span>Install</span>
            </button>

            <h1>DO . IT!</h1>

            <div class="dark-mode-toggle">
                <label class="switch">
                    <input type="checkbox" id="dark-mode-switch" role="switch" aria-label="Dark mode">
                    <span class="slider"></span>
                </label>
            </div>
        </div>
    </header>
