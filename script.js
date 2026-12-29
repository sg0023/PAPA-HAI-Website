const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Mobile menu
const nav = $('#nav'), menu = $('#menu');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

// Active tab underline
const sections = $$('main section');
function spy() {
  let current = sections[0].id;
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= 140) current = s.id; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
  $$('#nav a').forEach((a) => a.classList.toggle('active', a.hash === '#' + current));
}
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', spy);
spy();

// Before / after slider (mouse, touch and keyboard)
const box = $('#compare'), handle = $('#handle');
let pos = 50, dragging = false;
function setPos(value) {
  pos = Math.min(100, Math.max(0, value));
  box.style.setProperty('--pos', pos + '%');
  handle.setAttribute('aria-valuenow', Math.round(pos));
}
function move(e) {
  const r = box.getBoundingClientRect();
  setPos((e.clientX - r.left) / r.width * 100);
}
box.addEventListener('pointerdown', (e) => {
  dragging = true;
  box.setPointerCapture(e.pointerId);
  move(e);
});
box.addEventListener('pointermove', (e) => { if (dragging) move(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => box.addEventListener(t, () => { dragging = false; }));
handle.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
  if (step) { e.preventDefault(); setPos(pos + step); }
});

// Gallery filter
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.gallery figure').forEach((f) => { f.hidden = b.dataset.f !== 'all' && f.dataset.cat !== b.dataset.f; });
}));

// Photo viewer
const viewer = $('#viewer');
$$('.zoom').forEach((b) => b.addEventListener('click', () => {
  const img = b.querySelector('img');
  viewer.querySelector('img').src = img.src;
  viewer.querySelector('img').alt = img.alt;
  viewer.showModal();
}));
viewer.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') viewer.close(); });

// "Contact Us" on a service card pre-fills the message
const form = $('#form');
$$('[data-service]').forEach((a) => a.addEventListener('click', () => {
  form.elements.message.value = 'I need help with: ' + a.dataset.service;
}));

// Form opens WhatsApp with the typed details
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const phone = form.elements.phone;
  const digits = d.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    phone.setCustomValidity('Enter a 10-digit phone number');
    phone.reportValidity();
    return;
  }
  const text = `Hi PAPA HAI!\nName: ${d.name}\nPhone: ${d.phone}\nPreferred call time: ${d.time}\nMessage: ${d.message}`;
  const url = 'https://wa.me/919148447514?text=' + encodeURIComponent(text);
  const win = window.open(url, '_blank');
  if (win) win.opener = null; else location.href = url;
});
form.elements.phone.addEventListener('input', (e) => e.target.setCustomValidity(''));

// Social placeholders do nothing until real links are added
$$('[data-soon]').forEach((a) => a.addEventListener('click', (e) => {
  if (a.getAttribute('href') === '#') e.preventDefault();
}));
