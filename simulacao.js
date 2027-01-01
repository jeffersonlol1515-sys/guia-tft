// Partida de exemplo. O overlay e as molduras são os mesmos arquivos do app, dentro de iframes.
window.Simulacao = function () {
  const { T, el, cor, arte, tabuleiro } = Nucleo, ids = window.TFT_IDS || {}, L = 1600, A = 900;
  const CHANCE = [15, 20, 32, 30, 3]; // nível 8, só para o exemplo
  let comp = T.comps[0], loja = [], ouro = 54, modo = 'painel', painel = { x: 1184, y: 66 }, visto = true, naSala = [];
  const TAM = { pilula: [322, 54], faixa: [824, 124], painel: [400, 640], ampliado: [1180, 690] };
  const over = el('iframe', { id: 'foverlay', src: 'overlay/overlay.html?v=606c6ebcac', title: 'Overlay do Guia TFT' }), marca = el('iframe', { id: 'fmarca', src: 'overlay/marcador.html?v=426d46b795', title: 'Molduras na loja', tabindex: -1 });
  const vitrine = el('div', { class: 'vitrine' }), campo = el('div', { class: 'campo' }), saldo = el('div', { class: 'ouro' }), aviso = el('p', { class: 'nota', role: 'status' });
  const manda = (f, canal, v) => f.contentWindow?.postMessage({ guia: canal, v }, '*');
  const sorteia = () => { let r = Math.random() * 100, k = 0; while (r >= CHANCE[k]) r -= CHANCE[k++]; const l = T.campeoes.filter(c => c.custo === k + 1); return l[Math.random() * l.length | 0].nome; };
  // Garante pelo menos dois campeões da comp, para o exemplo sempre mostrar as molduras.
  function nova() {
    const da = comp.fases.final.map(u => u.nome).filter(n => Nucleo.porNome.get(n).custo <= 5), fora = [0, 1, 2, 3, 4].sort(() => Math.random() - .5);
    loja = [0, 1, 2, 3, 4].map(sorteia); loja[fora[0]] = comp.carregador; const o = da.filter(n => n !== comp.carregador); loja[fora[1]] = o[Math.random() * o.length | 0]; pintar();
  }
  function pintar() {
    const alvo = new Set(comp.fases.final.map(u => u.nome));
    vitrine.replaceChildren(...loja.map((n, i) => n ? el('button', { class: 'oferta', style: `--c:${cor(n)};--s:url("${arte(n)}")`, 'aria-label': `Comprar ${n}`, onclick: () => { const p = Nucleo.porNome.get(n).custo; if (ouro < p) return; ouro -= p; loja[i] = null; if (alvo.has(n) && !naSala.includes(n)) naSala.push(n); pintar(); } }, el('span', {}, n, el('b', {}, Nucleo.porNome.get(n).custo))) : el('div', { class: 'oferta vazia' })));
    campo.replaceChildren(tabuleiro(comp.fases.final.filter(u => naSala.includes(u.nome)), null, comp));
    saldo.textContent = ouro + ' de ouro';
    manda(marca, 'marcar', visto ? loja.map(n => !n || !alvo.has(n) ? null : n === comp.carregador ? 'carregador' : 'comp') : []);
    const m = loja.filter(n => alvo.has(n)); aviso.textContent = m.length ? 'Marcados nesta loja: ' + m.join(', ') + '.' : 'Nenhum campeão da comp nesta loja.';
  }
  const lugar = () => { const [w, h] = TAM[modo]; painel.x = Math.max(8, Math.min(L - w - 8, painel.x)); painel.y = Math.max(8, Math.min(A - h - 8, painel.y)); over.style.cssText = `left:${painel.x}px;top:${painel.y}px;width:${w}px;height:${h}px;visibility:${visto ? 'visible' : 'hidden'}`; };
  function mudar(m) { if (!TAM[m]) return; const d = painel.x + TAM[modo][0] / 2 > L / 2; if (d) painel.x += TAM[modo][0] - TAM[m][0]; modo = m; lugar(); manda(over, 'modo', m); estado(); }
  function trocaComp(c) { if (c === comp && loja.length) return; comp = c; naSala = c.fases.final.slice(0, 5).map(u => u.nome); if (!naSala.includes(c.carregador) && c.fases.final.length > 5) naSala[4] = c.carregador; nova(); }
  const cena = el('div', { class: 'cena' }, el('div', { class: 'piso' }), el('div', { class: 'rival' }, tabuleiro([])), campo, el('div', { class: 'fase' }, '4-2 · simulação'),
    el('div', { class: 'baixo' }, saldo, el('div', { class: 'nivel' }, 'Nível 8'), el('div', { class: 'acoes' }, el('button', { onclick: () => { ouro = Math.max(0, ouro - 4); pintar(); } }, 'Comprar XP'), el('button', { id: 'rolar', onclick: () => { ouro = ouro < 2 ? 54 : ouro - 2; nova(); } }, 'Atualizar')), vitrine), marca, over);
  marca.style.cssText = 'left:380px;top:732px;width:1024px;height:180px'; // 26px de sobra em cada lado para o brilho
  const palco = el('div', { class: 'palcojogo' }, cena), bots = {};
  const estado = () => { for (const k in bots) bots[k].setAttribute('aria-pressed', visto && k === modo); esconder.textContent = visto ? 'Esconder' : 'Mostrar'; };
  for (const [k, n] of Object.entries({ pilula: 'Pílula', faixa: 'Faixa', painel: 'Painel', ampliado: 'Ampliado' })) bots[k] = el('button', { class: 'acao', onclick: () => { visto = true; mudar(k); pintar(); } }, n);
  const esconder = el('button', { class: 'acao', onclick: () => { visto = !visto; lugar(); pintar(); estado(); } }, 'Esconder');
  const ro = new ResizeObserver(() => { const w = palco.clientWidth, h = palco.clientHeight, k = Math.min(w / L, h / A); cena.style.transform = `translate(${(w - L * k) / 2}px,${(h - A * k) / 2}px) scale(${k})`; }); ro.observe(palco);
  const ouvir = e => {
    const m = e.data; if (!m?.guiaApp) return;
    if (m.guiaApp === 'modo') mudar(m.v);
    if (m.guiaApp === 'comp') { const c = m.v && T.comps.find(x => ids[x.carregador] === m.v.carregador && x.fases.final.every(u => !ids[u.nome] || m.v.ids.includes(ids[u.nome]))); if (c) trocaComp(c); }
    if (m.guiaApp === 'mover') { painel.x += m.v.x; painel.y += m.v.y; lugar(); }
    if (m.guiaApp === 'fechar') { visto = false; lugar(); pintar(); estado(); }
    if (m.guiaApp === 'ajustar') manda(over, 'estado', 'ligado');
    if (m.guiaApp === 'pronto') { if (e.source === over.contentWindow) { manda(over, 'modo', modo); manda(over, 'estado', 'ligado'); } pintar(); }
  };
  addEventListener('message', ouvir);
  trocaComp(T.comps.find(c => c.id === 'ahri-jazz')); lugar(); estado();
  const tela = el('button', { class: 'acao', onclick: () => palco.requestFullscreen?.().catch(() => { tela.hidden = true; }) }, 'Tela cheia');
  return { no: [el('div', { class: 'barra' }, Object.values(bots), esconder, el('button', { class: 'marcar', onclick: nova }, 'Nova loja'), tela), el('div', { class: 'sala' }, palco), aviso], sair: () => { removeEventListener('message', ouvir); ro.disconnect(); } };
};
