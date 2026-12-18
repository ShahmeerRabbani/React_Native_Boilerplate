/* eslint-env browser */
const select = selector => document.querySelector(selector);
const nav = select('#nav');
const menu = select('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const theme = select('#theme');
function setTheme(mode) {
  const light = mode === 'light';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  theme.setAttribute(
    'aria-label',
    light ? 'Switch to dark mode' : 'Switch to light mode',
  );
  theme.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
}
try {
  setTheme(document.documentElement.dataset.theme);
} catch {
  setTheme('dark');
}
theme.onclick = () => {
  const mode =
    document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(mode);
  try {
    localStorage.setItem('theme-bae', mode);
  } catch {
    /* Private browsing */
  }
};

let reset;
const copy = select('#copyCommand');
copy.onclick = async () => {
  const command = select('#command');
  const label = copy.querySelector('span');
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(command.textContent);
    label.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(command);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    label.textContent = document.execCommand('copy')
      ? 'Copied!'
      : 'Select & copy';
  }
  reset = setTimeout(() => {
    label.textContent = 'Copy command';
  }, 2200);
};

const slides = [
  [
    'discover',
    'Connect with potential investors',
    'Discover promising businesses and meet founders ready to grow.',
  ],
  [
    'terraces',
    'Track business growth',
    'Follow new milestones and explore funding opportunities.',
  ],
  [
    'orbit',
    'Showcase your business',
    'Share your story with investors through a short video.',
  ],
];
let slide = 0;
select('#next').onclick = () => {
  slide = (slide + 1) % slides.length;
  const [art, title, detail] = slides[slide];
  const image = select('.art img');
  image.src = new URL(art + '.jpg', image.src).href;
  select('.previewText strong').textContent = title;
  select('.previewText p').textContent = detail;
  document
    .querySelectorAll('.dots i')
    .forEach((dot, i) => dot.classList.toggle('active', i === slide));
  select('#next span').textContent =
    slide === slides.length - 1 ? 'Replay' : 'Next';
};

function openFeature(hash) {
  const target = document.getElementById(hash === '#languages' ? 'i18n' : hash.slice(1));
  if (hash === '#languages') location.replace('#i18n');
  if (target?.tagName === 'DETAILS') target.open = true;
}
document.querySelectorAll('footer a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => openFeature(link.hash));
});
window.addEventListener('hashchange', () => openFeature(location.hash));
openFeature(location.hash);

const locale = select('#locale');
const translations = { en: 'Home', es: 'Inicio', fr: 'Accueil', ar: 'الرئيسية' };
function previewLanguage() {
  const code = locale.value;
  select('#locale-code').textContent = code;
  const result = select('#translation');
  result.lang = code;
  result.dir = code === 'ar' ? 'rtl' : 'ltr';
  result.textContent = translations[code];
}
locale.addEventListener('change', previewLanguage);
previewLanguage();
