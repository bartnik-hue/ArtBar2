(() => {
  // Mobilne Menu
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');

  function setMobileMenu(open) {
    menu.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
  }

  btn.addEventListener('click', () => {
    setMobileMenu(btn.getAttribute('aria-expanded') === 'false');
  });
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMobileMenu(false));
  });
  document.getElementById('main-header').addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      btn.focus();
    }
  });

  // Header scroll background change
  window.addEventListener('scroll', () => {
    const header = document.getElementById('main-header');
    if (window.scrollY > 50) {
      header.classList.add('bg-[#030303]/95', 'shadow-2xl');
    } else {
      header.classList.remove('bg-[#030303]/95', 'shadow-2xl');
    }
  });
})();
