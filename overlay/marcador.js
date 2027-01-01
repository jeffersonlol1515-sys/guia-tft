{
const faz = (c, ...f) => { const e = document.createElement('div'); e.className = c; e.append(...f); return e; };
const selos = [], casas = Array.from({ length: 5 }, () => {
  const selo = faz('selo'), faisca = faz('faisca', ...[12, 34, 55, 74, 90].map((x, d) => { const i = document.createElement('i'); i.style.cssText = `--x:${x};--d:${d * .43}`; return i; }));
  selos.push(selo); return faz('casa', faz('brilho'), faz('luz'), faisca, faz('aro'), selo);
});
document.getElementById('casas').append(...casas);
const trilho = document.getElementById('trilho'), ajuste = document.getElementById('ajuste');
let ultimo = [];
const pintar = m => {
  casas.forEach((c, i) => { c.className = 'casa' + (m[i] ? ' on ' + m[i] : ''); selos[i].textContent = m[i] === 'carregador' ? '★ Carregador' : 'Da comp'; });
  trilho.className = m.some(Boolean) ? 'on' : '';
};
window.janela?.aoMarcar(m => { ultimo = m; if (ajuste.hidden) pintar(m); });
window.janela?.aoAjustar(v => { ajuste.hidden = !v; pintar(v ? ['comp', 'carregador', 'comp', 'comp', 'comp'] : ultimo); });
document.getElementById('pronto').onclick = () => window.janela?.ajustar(false);
}
