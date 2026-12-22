const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Mobile menu
const menu = $('.menu-btn');
const nav = $('#nav');
const setMenu = (open) => {
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
};
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Ticker: a second copy makes the loop seamless
const track = $('#ticker');
track.append(...[...track.children].map((n) => n.cloneNode(true)));

// Hero: crosshairs, X/Y readout, and the tern following the pointer along its line
const hero = $('#hero');
const flight = $('#flight');
const tern = flight.querySelector('.tern');
const xy = $('#xy');
const TERN = 107; // tail to bill tip, px
const pad = (n) => String(Math.max(0, Math.round(n))).padStart(4, '0');
const fly = (x) => {
  const w = flight.clientWidth;
  tern.style.setProperty('--fly', `${Math.min(w, Math.max(TERN, x)) - w}px`);
};
hero.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = hero.getBoundingClientRect();
  hero.classList.add('on');
  hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
  hero.style.setProperty('--my', `${e.clientY - r.top}px`);
  xy.textContent = `X ${pad(e.clientX - r.left)} · Y ${pad(e.clientY - r.top)}`;
  if (!still.matches) fly(e.clientX - flight.getBoundingClientRect().left);
});
hero.addEventListener('pointerleave', () => { hero.classList.remove('on'); fly(Infinity); });

// One flight along the line when the page opens
if (!still.matches && tern.animate) {
  tern.animate([{ transform: `translateX(${TERN - flight.clientWidth}px)` }, { transform: 'translateX(0)' }],
    { duration: 1600, easing: 'cubic-bezier(.3,0,.1,1)' });
}

// "Discuss this service" ticks the matching boxes in the form
document.querySelectorAll('[data-needs]').forEach((link) => link.addEventListener('click', () => {
  for (const need of link.dataset.needs.split('|')) {
    const box = document.querySelector(`input[name="needs"][value="${need}"]`);
    if (box) box.checked = true;
  }
}));

// Contact form
const form = $('#form');
const error = $('#form-error');
const sent = $('#sent');
const button = form.querySelector('button[type=submit]');
const fail = (text) => { error.textContent = text; error.hidden = false; };
const done = (title, text) => {
  if (title) { $('#sent-title').textContent = title; $('#sent-text').textContent = text; }
  form.hidden = true; sent.hidden = false; sent.focus();
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  const data = new FormData(form);
  const needs = data.getAll('needs').join(', ');
  if (form.dataset.mailto) {
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nNeeds: ${needs || 'Not specified'}\nTimeline: ${data.get('timeline')}\n\n${data.get('message')}`;
    location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent('Project enquiry from ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
    done('Almost there.', `Your email app should now be open with your message ready to send. If it isn't, write to ${form.dataset.mailto}.`);
    return;
  }
  if (!form.getAttribute('action')) {
    fail("This form isn't connected yet, so your message was not sent.");
    return;
  }
  data.delete('needs');
  data.set('needs', needs);
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const res = await fetch(form.getAttribute('action'), { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    done();
  } catch {
    fail("Sorry, that didn't send. Your message is still here, so please try again in a moment.");
  } finally {
    button.disabled = false;
    button.textContent = 'Send enquiry →';
  }
});
