// Fill these in. Anything left empty stays hidden on the site.
const ME = {
  email: 'siddhesh.pawar.connect@gmail.com', // personal, not work
  linkedin: 'https://www.linkedin.com/in/siddhesh-pawar-627a291b5',
  resume: 'Siddhesh-Pawar-Resume.pdf', // web copy, without the phone number
  location: '',  // e.g. 'Pune, India'
  timeZone: '',  // e.g. 'Asia/Kolkata' — shows your local time
};

for (const el of document.querySelectorAll('[data-me]')) {
  const key = el.dataset.me;
  const value = ME[key];
  if (!value) continue;
  el.hidden = false;
  if (key === 'location') el.textContent = value;
  else el.href = key === 'email' ? `mailto:${value}` : value;
  if (key === 'email' && !el.textContent) el.textContent = value;
}
document.querySelector('[data-address]').textContent = ME.email;
const mail = document.querySelector('.mail');
mail.addEventListener('click', (e) => {
  // modified clicks and reduced motion keep the plain link
  if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  if (mail.classList.contains('launched')) return;
  mail.classList.add('launched');
  setTimeout(() => (location.href = mail.href), 950);
  setTimeout(() => mail.classList.remove('launched'), 2600);
});
if (ME.timeZone) {
  const clock = document.querySelector('.clock');
  const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: ME.timeZone });
  const tick = () => (clock.textContent = format.format(new Date()));
  tick();
  setInterval(tick, 15000);
}

const root = document.documentElement;
const progress = document.querySelector('.progress');
const draw = () => progress.style.setProperty('--progress', scrollY / (root.scrollHeight - innerHeight) || 0);
addEventListener('scroll', draw, { passive: true });
addEventListener('resize', draw);
draw();

const menu = document.querySelector('.menu');
document.querySelector('.burger').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) menu.close(); });

const pause = document.querySelector('.pause');
pause.addEventListener('click', () => {
  const on = root.classList.toggle('paused');
  pause.setAttribute('aria-pressed', on);
  pause.textContent = on ? 'Play motion' : 'Pause motion';
});
