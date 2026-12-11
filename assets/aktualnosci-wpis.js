// Udostępnianie wpisu aktualności: kopiowanie linku i systemowe "Udostępnij" (telefony).
(() => {
  const status = document.querySelector('.news-share-status');
  let timer;
  const say = (text) => {
    if (!status) return;
    status.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 2500);
  };

  document.querySelectorAll('[data-copy-link]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.getAttribute('data-copy-link');
      try {
        await navigator.clipboard.writeText(url);
        say('Link skopiowany');
      } catch (e) {
        window.prompt('Skopiuj link:', url);
      }
    });
  });

  const native = document.querySelector('.news-share-native');
  if (native && navigator.share) {
    native.hidden = false;
    native.addEventListener('click', () => {
      navigator.share({ title: native.dataset.shareTitle, url: native.dataset.shareUrl }).catch(() => {});
    });
  }
})();
