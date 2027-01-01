// Cartão do campeão: o que ele faz e a habilidade, com os textos do jogo (ui/habilidades.js). Aparece com o mouse em cima e some quando sai.
// Vale para qualquer retrato com data-heroi, no app, no site e no overlay. Nada aqui lê a partida: é a mesma ficha sempre.
(() => {
  const N = window.Nucleo, H = window.TFT_HAB || {}, { el, porNome, cor, nomeTrait, retrato } = N;
  const br = n => String(n).replace('.', ',');
  // Uma frase simples com a função, a partir da classe e do alcance que o jogo dá ao campeão.
  const papel = h => ({
    Tank: 'Fica na frente e segura o dano para o time.',
    Fighter: h.alc > 3 ? 'Luta de perto e de longe: aguenta pancada e causa dano.' : 'Luta na frente: aguenta pancada e causa dano.',
    Carry: 'Causa dano principalmente com os ataques. Fica atrás, protegido.',
    Caster: 'Causa dano principalmente com a habilidade. Fica atrás, protegido.',
    Reaper: 'Causa muito dano de perto, mas aguenta menos que um tanque.',
    Specialist: 'Tem um jeito próprio de jogar: a habilidade explica.'
  })[h.tipo];
  const DANO = { AD: 'Dano físico', AP: 'Dano mágico', H: 'Dano físico e mágico' };
  // O texto vem com marcas simples, <f>, <m>, <v>, <s> e <b>. Vira elemento por elemento, sem HTML solto.
  const rico = t => t.split(/(<\w>.*?<\/\w>)/).filter(Boolean).map(p => { const m = p.match(/^<(\w)>(.*)<\/\w>$/); return m ? el(m[1] === 'b' ? 'b' : 'span', m[1] === 'b' ? {} : { class: 'h-' + m[1] }, m[2]) : p; });
  const temTres = h => h.texto.some(t => /\d\/\d/.test(t.replace(/<\/?\w>/g, '')));
  function habilidade(n) {
    const h = H[n]; if (!h) return null;
    return el('div', { class: 'h-hab' }, el('div', { class: 'h-nome' }, el('b', {}, h.hab), h.mana[1] ? el('span', {}, h.mana[0] ? `Mana ${h.mana[1]}, começa com ${h.mana[0]}` : `Mana ${h.mana[1]}`) : el('span', {}, 'Sempre ativa')),
      h.texto.map(t => el('p', {}, rico(t))), temTres(h) ? el('small', {}, 'Três números seguidos valem para 1, 2 e 3 estrelas.') : null);
  }
  const faz = n => { const h = H[n]; return h && el('div', { class: 'h-faz' }, el('p', {}, papel(h)), el('div', {}, [DANO[h.dano], ...h.faz].map(x => el('i', {}, x)))); };
  const libera = n => N.comoLiberar(n) ? el('p', { class: 'h-libera' }, el('b', {}, 'Precisa liberar. '), N.comoLiberar(n)) : null;
  const atributos = n => { const h = H[n]; return h && el('dl', { class: 'h-atr' }, [['Vida', h.vida], ['Ataque', h.atq], ['Vel. de ataque', h.vel], ['Armadura', h.arm], ['Res. mágica', h.rm], ['Alcance', h.alc]].filter(x => x[1] != null).map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, br(v))))); };
  const topo = n => { const c = porNome.get(n), h = H[n]; return el('div', { class: 'h-topo' }, retrato(n), el('div', {}, el('b', {}, n), el('span', {}, `Custo ${c.custo}${h ? ' · ' + h.papel : ''}`), el('small', {}, c.traits.map(nomeTrait).join(' · ')))); };
  const miolo = n => [topo(n), faz(n), habilidade(n), libera(n)];
  // cheia: a versão fixa da aba Campeões, com os atributos.
  const ficha = (n, cheia) => el('div', { class: 'heroi-ficha' + (cheia ? ' cheia' : ''), style: '--c:' + cor(n) }, ...miolo(n).filter(Boolean), ...(cheia ? [atributos(n)].filter(Boolean) : []));
  Object.assign(N, { ficha, habilidade, fazHeroi: faz, atributosHeroi: atributos });

  let cartao = null, alvo = null, nome = '', espera = 0, tirados = [], encaixe = null, apertado = false, toque = null, mataClique = false;
  // Da imagem sobe até três níveis, enquanto o bloco for de um campeão só: assim o nome e a borda também contam.
  function achar(t) {
    if (!(t instanceof Element) || t.closest('.ico,.p-montar,.heroi-ficha')) return null;
    // Onde o espaço fixo ao lado já mostra a ficha, o cartão solto só repetiria.
    const s = t.closest('[data-semcartao]'); if (s && (s.dataset.semcartao || s.nextElementSibling?.offsetParent)) return null;
    const d = t.closest('[data-heroi]'); if (d) return { no: d, n: d.dataset.heroi };
    for (let e = t, i = 0; e && i < 4 && e !== document.body; e = e.parentElement, i++) { const r = e.getBoundingClientRect(); if (r.width > 260 || r.height > 330) return null; const l = e.querySelectorAll('[data-heroi]'); if (l.length === 1) return { no: e, n: l[0].dataset.heroi }; if (l.length) return null; }
    return null;
  }
  // A dica do próprio sistema apareceria por cima do cartão. Ela sai enquanto o mouse está ali e volta depois.
  const semDica = no => { for (let e = no, i = 0; e && i < 4; e = e.parentElement, i++) if (e.title) { tirados.push([e, e.title]); e.removeAttribute('title'); } };
  function esconder() {
    clearTimeout(espera); for (const [e, t] of tirados) if (!e.title) e.title = t; tirados = []; alvo = null; nome = '';
    if (cartao) { cartao.remove(); cartao = null; } if (encaixe) { const f = encaixe; encaixe = null; f(null); }
  }
  function mostrar(a) {
    const r = a.no.getBoundingClientRect(); if (!a.no.isConnected || document.body.classList.contains('arrastando')) return esconder();
    const c = ficha(a.n); c.classList.add('heroi-cartao'); c.setAttribute('role', 'tooltip'); cartao?.remove(); cartao = null;
    // A faixa do overlay é baixa demais para um cartão solto: ela abre um espaço próprio embaixo (ou em cima).
    if (N.ondeCartao?.(c)) { encaixe = N.ondeCartao; return; } if (encaixe) { encaixe(null); encaixe = null; }
    cartao = c; c.style.visibility = 'hidden'; document.body.append(c);
    const W = innerWidth, A = innerHeight, m = 8; if (c.offsetHeight > A - 2 * m) c.style.width = Math.min(W - 2 * m, 520) + 'px'; if (c.offsetHeight > A - 2 * m) c.classList.add('miudo');
    const w = c.offsetWidth, h = c.offsetHeight, lim = (v, t) => Math.max(m, Math.min(v, t)); let x, y;
    if (r.right + m + w <= W - m || r.left - m - w >= m) { x = r.right + m + w <= W - m ? r.right + m : r.left - m - w; y = lim(r.top + r.height / 2 - h / 2, A - h - m); }
    else { x = lim(r.left + r.width / 2 - w / 2, W - w - m); y = r.bottom + m + h <= A - m ? r.bottom + m : r.top - m - h >= m ? r.top - m - h : r.top + r.height / 2 < A / 2 ? A - h - m : m; }
    c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.visibility = '';
  }
  const sobre = t => {
    const a = achar(t); if (!a || !porNome.has(a.n) || !H[a.n]) { if (alvo) sair(); return; }
    if (alvo && a.n === nome && alvo.isConnected && (alvo.contains(a.no) || a.no.contains(alvo))) { clearTimeout(saida); saida = 0; return; }
    const aberto = !!(cartao || encaixe); clearTimeout(saida); saida = 0; clearTimeout(espera); for (const [e, d] of tirados) if (!e.title) e.title = d; tirados = []; alvo = a.no; nome = a.n; semDica(t); semDica(a.no); espera = setTimeout(mostrar, aberto ? 40 : 220, a);
  };
  let saida = 0; const sair = () => { if (!saida) saida = setTimeout(() => { saida = 0; esconder(); }, encaixe ? 160 : 60); };
  addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || apertado) return; sobre(e.target); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sair(); }); addEventListener('blur', () => { if (!encaixe) esconder(); });
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { apertado = true; if (!encaixe) esconder(); return; }
    // No celular: segurar o dedo no campeão mostra o cartão. Se o retrato não é botão nem link, um toque já basta.
    const a = achar(e.target), simples = a && !e.target.closest('a,button,[data-casa],label'); esconder(); mataClique = false; clearTimeout(toque?.t); toque = a && { a, x: e.clientX, y: e.clientY, simples, t: setTimeout(() => { if (toque && !document.body.classList.contains('arrastando')) { alvo = a.no; nome = a.n; mostrar(a); mataClique = true; } }, 420) };
  }, true);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 10) { clearTimeout(toque.t); toque = null; } }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { apertado = false; return; } if (!toque) return; clearTimeout(toque.t); if (toque.simples && !cartao) { alvo = toque.a.no; nome = toque.a.n; mostrar(toque.a); } toque = null; setTimeout(() => { mataClique = false; }, 400); }, true);
  addEventListener('pointercancel', () => { clearTimeout(toque?.t); toque = null; apertado = false; });
  addEventListener('click', e => { if (mataClique) { mataClique = false; e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', e => { if (toque || mataClique) e.preventDefault(); }, true);
  addEventListener('scroll', () => { if (!encaixe) esconder(); }, { capture: true, passive: true }); addEventListener('hashchange', esconder);
  // A página pode se redesenhar com o mouse parado em cima. Sem o retrato na tela, o cartão também sai.
  setInterval(() => { if (alvo && !alvo.isConnected) esconder(); }, 300);
})();
