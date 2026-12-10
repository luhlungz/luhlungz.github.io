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

// Orthographic projection of a key and a three-layer access controller.
function accessModel(angle, minute) {
  const faces = [];
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const active = minute < 60;
  function project([x, y, z]) {
    const depth = x * sin + z * cos;
    return [260 + (x * cos - z * sin), 178 - y * .88 + depth * .45, depth * .88 + y * .45];
  }
  function face(points, colour, edge = '#333b38') {
    const projected = points.map(project);
    faces.push({
      depth: projected.reduce((sum, point) => sum + point[2], 0) / points.length,
      path: projected.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' '),
      colour, edge
    });
  }
  function box(x, y, z, w, h, d, colours) {
    const a = [x,y,z], b = [x+w,y,z], c = [x+w,y,z+d], e = [x,y,z+d];
    const top = [a,b,c,e].map(([px,py,pz]) => [px,py+h,pz]);
    [[a,b],[b,c],[c,e],[e,a]].forEach(([p,q], i) => {
      face([p,q,top[(i+1)%4],top[i]], colours[1+i%2]);
    });
    face(top, colours[0]);
  }
  const alloy = ['#626e68','#343e3a','#48524c'];
  const base = ['#363f39','#202622','#2a332e'];
  const light = active ? ['#d1e88f','#879652','#a9bb70'] : ['#787d73','#494e48','#5a6057'];
  box(-104,-58,-68,208,7,136,base);
  for (let layer=0; layer<3; layer++) {
    const y = -45 + layer*15;
    box(-92,y,-53,184,10,106,alloy);
    for (let port=0; port<8; port++) {
      box(-75+port*12,y+3,53,7,3,1,base);
    }
    box(62,y+4,53,14,2,1,light);
  }
  box(-49,-3,-31,98,4,62,base);
  box(-33,1,-6,66,2,12,light);
  // Extruded key with an open bow. The key lifts as the grant expires.
  const height = 47 + 32 * Math.pow(minute/60, 5);
  const tone = active ? ['#bdcb91','#e3ecc7','#77835f'] : ['#859087','#bac3b7','#5e675f'];
  const keyPoint = (x,y,z) => [x, y+height, z];
  const ring = (i,r,z) => keyPoint(-36+r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12),z);
  for(let i=0;i<24;i++){
    face([ring(i,32,-4),ring(i+1,32,-4),ring(i+1,32,4),ring(i,32,4)],tone[2]);
    face([ring(i,15,-4),ring(i,15,4),ring(i+1,15,4),ring(i+1,15,-4)],tone[2]);
    for (const z of [-4,4]) face([ring(i,32,z),ring(i+1,32,z),ring(i+1,15,z),ring(i,15,z)],tone[0],tone[0]);
  }
  box(-8,height-6,-4,77,13,8,[tone[1],tone[0],tone[2]]);
  box(42,height-17,-4,9,12,8,[tone[1],tone[0],tone[2]]);
  box(60,height-20,-4,9,15,8,[tone[1],tone[0],tone[2]]);
  return faces.sort((a,b)=>a.depth-b.depth).map(f =>
    '<polygon points="'+f.path+'" fill="'+f.colour+'" stroke="'+f.edge+'" stroke-width=".65" stroke-linejoin="round"/>'
  ).join('');
}

const scene = document.querySelector('.access-scene');
if (scene) {
  const controls = scene.querySelector('.scene-controls');
  const range = controls.querySelector('input');
  const play = controls.querySelector('.session-play');
  const rotate = controls.querySelector('.turn-model');
  const object = scene.querySelector('.access-object');
  const state = scene.querySelector('.session-state');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = .60;
  let timer = null;

  function draw() {
    const minute = Number(range.value);
    object.innerHTML = accessModel(angle, minute);
    const status = minute < 60 ? 'Active' : 'Expired';
    state.textContent = status + ' · ' + String(minute).padStart(2,'0') + ' / 60 min';
    range.setAttribute('aria-valuetext', minute + ' minutes elapsed, access ' + status.toLowerCase());
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play timeline';
  }

  play.addEventListener('click', () => {
    if (timer !== null) { stop(); return; }
    if (Number(range.value) === 60) range.value = '0';
    if (reducedMotion.matches) {
      range.value = '60';
      draw();
      return;
    }
    draw();
    play.textContent = 'Pause';
    timer = setInterval(() => {
      range.value = String(Math.min(60, Number(range.value) + 1));
      draw();
      if (Number(range.value) === 60) stop();
    }, 130);
  });
  range.addEventListener('input', () => { stop(); draw(); });
  rotate.addEventListener('click', () => { angle += Math.PI/6; draw(); });
  reducedMotion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  controls.hidden = false;
  draw();
}
