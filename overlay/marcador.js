{
const casas = [...document.querySelectorAll('#casas i')], ajuste = document.getElementById('ajuste');
let ultimo = [];
const pintar = m => casas.forEach((c, i) => c.className = m[i] ? 'on ' + m[i] : '');
window.janela?.aoMarcar(m => { ultimo = m; if (ajuste.hidden) pintar(m); });
window.janela?.aoAjustar(v => { ajuste.hidden = !v; pintar(v ? ['comp', 'carregador', 'comp', 'comp', 'comp'] : ultimo); });
document.getElementById('pronto').onclick = () => window.janela?.ajustar(false);
}
