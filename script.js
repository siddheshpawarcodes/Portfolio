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

// Sideways story: vertical scrolling moves the track horizontally.
const root = document.documentElement;
const story = document.querySelector('.story');
const track = document.querySelector('.track');
const wide = matchMedia('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
const progress = document.querySelector('.progress');
// Sizes are measured in layout() only, so scrolling never forces a reflow.
let max = 0, start = 0, total = 0, x = 0, last = 0, frame = 0;
const shows = [...document.querySelectorAll('.show')];
let places = [];

const target = () => Math.min(max, Math.max(0, scrollY - start));

function draw(now) {
  frame = 0;
  if (wide.matches) {
    const goal = target();
    const step = 1 - Math.pow(0.86, Math.min(now - last, 50) / 16.7); // same feel at 60 and 120 Hz
    x = Math.abs(goal - x) < 0.5 ? goal : x + (goal - x) * step;
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
    for (const { el, left, width } of places) {
      const p = (left - x) / width; // 0 when the app preview fills the screen
      if (Math.abs(p) < 1.5) el.style.setProperty('--p', p.toFixed(3));
    }
    if (x !== goal) queue();
  }
  last = now;
  progress.style.setProperty('--progress', total ? scrollY / total : 0);
}
const queue = () => (frame ||= requestAnimationFrame(draw));

function layout() {
  root.classList.toggle('sideways', wide.matches);
  track.style.transform = '';
  story.style.height = '';
  shows.forEach((el) => el.style.removeProperty('--p'));
  if (wide.matches) {
    max = track.scrollWidth - track.parentElement.clientWidth;
    story.style.height = `${max + innerHeight}px`;
    start = story.offsetTop;
    places = shows.map((el) => ({ el, left: el.offsetLeft, width: el.offsetWidth }));
    x = target();
  }
  total = root.scrollHeight - innerHeight;
  queue();
}

// Horizontal position of an element inside the track.
const offset = (el) => el.getBoundingClientRect().left - track.getBoundingClientRect().left;

function go(el, behavior = 'smooth') {
  if (wide.matches) scrollTo({ top: story.offsetTop + Math.min(max, offset(el)), behavior });
  else el.scrollIntoView({ behavior });
}

const menu = document.querySelector('.menu');
document.querySelector('.burger').addEventListener('click', () => menu.showModal());

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const el = document.querySelector(link.getAttribute('href'));
  event.preventDefault();
  menu.close();
  go(el);
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
});

// Keyboard users: bring a focused link into view.
track.addEventListener('focusin', (event) => {
  if (!wide.matches || event.target.matches('.panel')) return;
  const box = event.target.getBoundingClientRect();
  if (box.left < story.offsetLeft || box.right > innerWidth) {
    scrollTo({ top: story.offsetTop + Math.min(max, Math.max(0, offset(event.target) - 80)) });
  }
});

const pause = document.querySelector('.pause');
pause.addEventListener('click', () => {
  const on = root.classList.toggle('paused');
  pause.setAttribute('aria-pressed', on);
  pause.textContent = on ? 'Play motion' : 'Pause motion';
});

addEventListener('scroll', queue, { passive: true });
addEventListener('resize', layout);
wide.addEventListener('change', layout);
document.fonts.ready.then(layout);
layout();
