// theme.js — shared light/dark theme toggle for Alumni Connect
// Include this on every page with: <script src="theme.js"></script>
// Then add a button with id="themeToggleBtn" anywhere in your header/sidebar.

(function () {
    // Inject dark-mode override styles once
    const style = document.createElement('style');
    style.id = 'theme-override-styles';
    style.textContent = `
        html.dark body { background-color: #14161a !important; color: #e5e7eb !important; }
        html.dark .bg-background { background-color: #14161a !important; }
        html.dark .bg-surface, html.dark .bg-surface-bright { background-color: #14161a !important; }
        html.dark .bg-surface-container-lowest { background-color: #1e2128 !important; }
        html.dark .bg-surface-container-low,
        html.dark .bg-surface-container,
        html.dark .bg-surface-container-high,
        html.dark .bg-surface-container-highest { background-color: #262a33 !important; }
        html.dark .text-on-surface { color: #e5e7eb !important; }
        html.dark .text-on-surface-variant { color: #aab0bd !important; }
        html.dark .text-primary { color: #8aa4cf !important; }
        html.dark .border-outline-variant { border-color: #3a3f4b !important; }
        html.dark .bg-primary { background-color: #0a1e3d !important; }
        html.dark .bg-primary-container { background-color: #16335c !important; }
        html.dark .text-on-primary { color: #ffffff !important; }
        html.dark .bg-secondary-container { background-color: #5c4300 !important; color: #ffdfa0 !important; }
        html.dark .text-on-secondary-container { color: #ffdfa0 !important; }
        html.dark input.input-style, html.dark .input-style,
        html.dark input, html.dark select, html.dark textarea {
            background-color: #1e2128 !important;
            color: #e5e7eb !important;
            border-color: #3a3f4b !important;
        }
        html.dark .bg-error-container { background-color: #5c1a1a !important; color: #ffb4ab !important; }
        html.dark .bg-green-50 { background-color: #0f2e1a !important; }
        html.dark .shadow-sm, html.dark .shadow-md, html.dark .shadow-lg { box-shadow: 0 4px 6px -1px rgba(0,0,0,0.4) !important; }
        .theme-toggle-btn {
            display: flex; align-items: center; justify-content: center;
            width: 40px; height: 40px; border-radius: 9999px;
            cursor: pointer; transition: background-color 0.2s;
            background: rgba(255,255,255,0.1);
            color: inherit;
            border: none;
        }
        .theme-toggle-btn:hover { background: rgba(255,255,255,0.2); }
    `;
    document.head.appendChild(style);

    // Apply saved theme preference immediately (before paint, to avoid flash)
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    }

    function updateToggleIcon() {
        const btn = document.getElementById('themeToggleBtn');
        if (!btn) return;
        const isDark = document.documentElement.classList.contains('dark');
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        if (iconSpan) {
            iconSpan.textContent = isDark ? 'light_mode' : 'dark_mode';
        } else {
            btn.textContent = isDark ? '☀️' : '🌙';
        }
        btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateToggleIcon();
    }

    window.addEventListener('DOMContentLoaded', () => {
        const btn = document.getElementById('themeToggleBtn');
        if (btn) {
            btn.addEventListener('click', toggleTheme);
            updateToggleIcon();
        }
    });
})();