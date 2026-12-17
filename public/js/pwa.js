/* ============================================================================================
   PWA: đăng ký service worker (chơi offline), thông báo bản mới, nút "Cài app"
   ============================================================================================ */
(function () {
  const swOk = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');

  function toast(msg, btnText, onClick) {
    let el = document.getElementById('pwaToast');
    if (!el) { el = document.createElement('div'); el.id = 'pwaToast'; el.className = 'pwa-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = `<span>${msg}</span><button type="button" class="mario-btn pwa-toast-btn">${btnText}</button><button type="button" class="pwa-toast-x" aria-label="Đóng">✕</button>`;
    el.querySelector('.pwa-toast-btn').onclick = onClick;
    el.querySelector('.pwa-toast-x').onclick = () => el.remove();
  }

  if (swOk) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return; // lần cài đầu: không cần tải lại
      reloading = true;
      location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => {
        const offer = w => toast('Có bản cập nhật mới của game.', 'Tải lại', () => w.postMessage('skipWaiting'));
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
        });
      }).catch(() => { /* không đăng ký được (ví dụ chế độ riêng tư): game vẫn chạy bình thường */ });
    });
  }

  // Nút "Cài app" (Chrome/Edge/Android). iOS không có sự kiện này: dùng Chia sẻ → Thêm vào Màn hình chính.
  let deferred = null;
  const btn = () => document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    if (btn()) btn().classList.remove('hidden');
  });
  window.addEventListener('appinstalled', () => { deferred = null; if (btn()) btn().classList.add('hidden'); });
  document.addEventListener('DOMContentLoaded', () => {
    if (btn()) btn().onclick = async () => {
      if (!deferred) return;
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) { /* bỏ qua */ }
      deferred = null;
      btn().classList.add('hidden');
    };
  });
})();
