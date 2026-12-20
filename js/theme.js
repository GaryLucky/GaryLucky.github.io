const root = document.documentElement;
try {
  root.dataset.theme = localStorage.getItem('theme') || 'light';
} catch {}
document.querySelector('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

