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

// Enhance the static, readable sequence with user-controlled stages.
document.querySelectorAll('.system-map').forEach(map => {
  const stages = [...map.querySelectorAll('.map-stages > li')];
  const caption = document.createElement('p');
  caption.className = 'map-caption';
  caption.setAttribute('aria-live', 'polite');
  const buttons = stages.map((stage, index) => {
    const face = stage.querySelector('.stage-face');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = face.className;
    button.append(...face.childNodes);
    face.replaceWith(button);
    button.addEventListener('click', () => select(index));
    return button;
  });
  function select(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    caption.textContent = stages[index].querySelector('.stage-note').textContent;
  }
  map.append(caption);
  map.classList.add('interactive');
  select(0);
});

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
