const $$ = (s) => document.querySelectorAll(s);
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
document.getElementById('year').textContent = new Date().getFullYear();

// Reveal sections as they enter the viewport.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('show'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => revealObserver.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('show'));
}

// Scroll progress and active navigation.
const updateScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector('.progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let current = 'home';
  $$('main section[id]').forEach((section) => { if (section.getBoundingClientRect().top < innerHeight / 3) current = section.id; });
  $$('nav a').forEach((link) => link.classList.toggle('active', link.hash === `#${current}`));
};
addEventListener('scroll', updateScroll, { passive: true }); updateScroll();

// Rotating words in the hero.
const words = ['the web', 'interactive experiences', 'data and insights', 'new ideas'];
const typed = document.getElementById('typed');
let wordIndex = 0, charIndex = words[0].length, deleting = true;
function typeLoop() {
  charIndex += deleting ? -1 : 1;
  typed.textContent = words[wordIndex].slice(0, charIndex);
  let delay = deleting ? 42 : 82;
  if (!deleting && charIndex === words[wordIndex].length) { deleting = true; delay = 1500; }
  else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; }
  setTimeout(typeLoop, delay);
}
if (!calm) setTimeout(typeLoop, 1800);

// Interactive command terminal.
const replies = {
  help: 'Available commands: about, skills, projects, resume, contact, clear',
  about: "I am Siddharth — a BCA student, web developer and data analytics enthusiast from Rewari, Haryana.",
  skills: 'Web: HTML5, CSS3, JavaScript, Git & GitHub, Firebase, VS Code. Data: Excel, SQL, Python basics, MySQL, Jupyter Notebook and data visualization.',
  projects: [['InkTwin — GitHub', 'https://github.com/SiddharthRohilla001/inktwin-assignment-generator-live'], ['InkTwin — Live demo', 'https://siddharthrohilla001.github.io/inktwin-assignment-generator-live/']],
  resume: [['Open original resume (PDF)', 'Siddharth_Resume.pdf']],
  contact: [['Email Siddharth', 'mailto:siddharthrohilla41@gmail.com'], ['GitHub profile', 'https://github.com/SiddharthRohilla001']]
};
const terminalOutput = document.querySelector('.term-out');
function addTerminalLine(text, className) {
  const p = document.createElement('p'); p.textContent = text;
  if (className) p.className = className;
  terminalOutput.append(p); return p;
}
function runCommand(command) {
  const cmd = command.trim().toLowerCase(); if (!cmd) return;
  if (cmd === 'clear') { terminalOutput.textContent = ''; return; }
  addTerminalLine(`$ ${cmd}`, 'you');
  const response = Object.prototype.hasOwnProperty.call(replies, cmd)
    ? replies[cmd]
    : 'Command not found. Type "help" to see available commands.';
  if (typeof response === 'string') addTerminalLine(response);
  else response.forEach(([label, url]) => {
    const p = addTerminalLine(''); const a = document.createElement('a');
    a.textContent = `${label} ↗`; a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(a);
  });
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}
$$('[data-cmd]').forEach((button) => button.addEventListener('click', () => runCommand(button.dataset.cmd)));
document.querySelector('.term-form').addEventListener('submit', (event) => {
  event.preventDefault(); const input = event.currentTarget.querySelector('input');
  runCommand(input.value); input.value = '';
});

// Subtle card tilt and pointer-following glow.
if (!calm) $$('.skill-card, .project-card, .fact').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--y', `${event.clientY - rect.top}px`);
    if (event.pointerType === 'mouse') {
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-2px)`;
    }
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

// Animated purple network background.
if (!calm) {
  const canvas = document.getElementById('net');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (ctx) {
  let points = [], mouse = { x: -1000, y: -1000 }, width = 0, height = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = Array.from({ length: Math.min(75, Math.floor(width / 18)) }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  }
  resize(); addEventListener('resize', resize);
  addEventListener('pointermove', (event) => { mouse.x = event.clientX; mouse.y = event.clientY; }, { passive: true });
  function draw() {
    ctx.clearRect(0, 0, width, height);
    points.forEach((point, index) => {
      point.x += point.vx; point.y += point.vy;
      if (point.x < 0 || point.x > width) point.vx *= -1;
      if (point.y < 0 || point.y > height) point.vy *= -1;
      ctx.fillStyle = 'rgba(190, 145, 255, .7)'; ctx.fillRect(point.x, point.y, 2, 2);
      for (let j = index + 1; j < points.length; j++) {
        const other = points[j], distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance < 125) { ctx.strokeStyle = `rgba(157, 105, 235, ${(1 - distance / 125) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(other.x, other.y); ctx.stroke(); }
      }
      const md = Math.hypot(point.x - mouse.x, point.y - mouse.y);
      if (md < 150) { ctx.strokeStyle = `rgba(205, 170, 255, ${(1 - md / 150) * .35})`; ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    });
    requestAnimationFrame(draw);
  }
  draw();
  }
}
