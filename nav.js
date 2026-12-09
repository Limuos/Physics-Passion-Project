// Mobile menu and back-to-top button (used on every page)
(function () {
  var menuBtn = document.getElementById('menu-btn');
  var navLinks = document.getElementById('nav-links');
  var toTop = document.getElementById('to-top');

  function closeMenu() {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('scroll', function () {
    toTop.classList.toggle('show', window.scrollY > 300);
  }, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();
