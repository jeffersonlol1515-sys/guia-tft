// Faz o papel da janela do app dentro da simulação.
{
const f = {}, ouvir = c => g => f[c] = g, manda = (c, v) => parent.postMessage({ guiaApp: c, v }, '*');
window.janela = { inicial: 'ahri-jazz', modo: v => manda('modo', v), comp: v => manda('comp', v), ajustar: v => manda('ajustar', v), guia: () => {}, esconder: () => manda('fechar'), copiar: async t => { await navigator.clipboard.writeText(t); return true; },
  aoTravar: ouvir('travado'), aoModo: ouvir('modo'), aoEstado: ouvir('estado'), aoMarcar: ouvir('marcar'), aoAjustar: ouvir('ajuste') };
addEventListener('message', e => { if (e.source === parent && e.data?.guia) f[e.data.guia]?.(e.data.v); });
addEventListener('load', () => manda('pronto'));
let p = null;
addEventListener('pointerdown', e => { const h = e.target.closest('header,#mini'); if (h && !e.target.closest('button,.carta')) { p = [e.screenX, e.screenY]; h.setPointerCapture(e.pointerId); } });
addEventListener('pointermove', e => { if (!p) return; manda('mover', { x: e.screenX - p[0], y: e.screenY - p[1] }); p = [e.screenX, e.screenY]; });
addEventListener('pointerup', () => p = null);
}
