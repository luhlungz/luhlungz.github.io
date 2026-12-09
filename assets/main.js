const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');
if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('open');
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (navLinks) navLinks.classList.remove('open');
    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
  });
});


if (menuButton && navLinks) {
  document.documentElement.classList.add('menu-ready');
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.focus();
    }
  });
}

const spotlight = document.querySelector('.spotlight');
const tiltEnabled = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
if (spotlight) {
  spotlight.addEventListener('pointermove', (event) => {
    if (!tiltEnabled.matches || event.pointerType === 'touch') return;
    const bounds = spotlight.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    spotlight.style.setProperty('--tilt-x', (x * 26) + 'deg');
    spotlight.style.setProperty('--tilt-y', (-y * 26) + 'deg');
  });
  spotlight.addEventListener('pointerleave', () => {
    spotlight.style.removeProperty('--tilt-x');
    spotlight.style.removeProperty('--tilt-y');
  });
}

if (navLinks && 'IntersectionObserver' in window) {
  const links = new Map([...navLinks.querySelectorAll('a[href^="#"]')].map(link => [link.hash.slice(1), link]));
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visible.add(entry.target.id);
      else visible.delete(entry.target.id);
    });
    const current = visible.values().next().value;
    links.forEach((link, id) => {
      if (id === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-10% 0px -45% 0px' });
  links.forEach((link, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}
