// Página de tiers: comps, itens e aprimoramentos de S a D. Letras fixas por patch, vindas dos sites citados no fim da página.
window.PaginaTiers = ({ band, claro, mapa, limpo, dia }) => {
  const { T, el, LETRAS, RARIDADES, letras, letraAug, selo, comSelo, dica, nomeItem, nomeAug, textoAug, iconeAug, cor, icone } = Nucleo;
  const ABAS = { comps: 'Comps', completos: 'Itens completos', artefatos: 'Artefatos', radiantes: 'Radiantes', emblemas: 'Emblemas' };
  const DIZ = { comps: '', completos: 'Itens feitos com dois componentes.', artefatos: 'Clique para ver em quem usar.', radiantes: 'Versões radiantes dos itens completos.', emblemas: 'Clique para ver as comps que aproveitam.' };
  const link = f => el('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.nome);
  const fonte = () => el('p', { class: 'nota' }, 'As letras são a opinião dos autores de ', link(T.tiers.fontes.principal), ` para o patch ${T.tiers.patch}, conferidas em ${dia(T.tiers.conferido)}. Não são taxa de vitória nem colocação.`);
  // Quem aproveita a peça, pelas comps do guia.
  const onde = (n, tipo) => T.comps.flatMap(c => tipo === 'emblemas' ? (c.emblemas || []).filter(e => e.nome === n).map(e => [c, e.quem ? `${e.quem} em ${c.nome}` : c.nome])
    : tipo === 'completos' ? Object.keys(c.itens).filter(k => c.itens[k].includes(n) || c.alternativas[k]?.includes(n)).map(k => [c, `${k} em ${c.nome}`])
      : Object.entries(c.especiais || {}).filter(([, g]) => g[tipo]?.includes(n)).map(([k]) => [c, `${k} em ${c.nome}`]));
  const comoLer = () => claro(el('h3', {}, 'Como ler'), el('p', {}, 'S é o mais forte e D o mais fraco, sempre dentro do mesmo grupo. Um item B que encaixa no seu carregador rende mais do que um S que ninguém no seu time aproveita.'),
    el('p', { class: 'nota' }, link(T.tiers.fontes.principal), ' classifica de S a C. Só nos aprimoramentos existe D: são os que ela pôs em C e ', link(T.tiers.fontes.d), ' pôs em D. Indicações de artefatos e emblemas: ', ...T.tiers.outras.flatMap((f, i) => [i ? ', ' : '', link(f)]), '. Radiantes por campeão e emblemas por sinergia são leitura nossa.'));
  // Aprimoramentos: os três níveis lado a lado, de S a D. nivel deixa só um deles à vista.
  function aprimoramentos(nivel) {
    if (!T.tiers) return pagina();
    let so = RARIDADES[nivel] ? nivel : ''; const NIVEIS = ['prata', 'ouro', 'prismatico'], lista = el('div', { class: 'escada' }), det = el('aside', { class: 'ficha detalhe explica', role: 'status' }), conta = el('p', { class: 'nota', role: 'status' });
    const ver = (k, r, b) => {
      lista.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b.setAttribute('aria-pressed', true);
      const muda = T.comps.filter(c => c.condicao?.aprimoramento === k), usos = T.comps.filter(c => !muda.includes(c) && c.aprimoramentos[r]?.includes(k)), liga = c => el('p', { class: 'uso1' }, el('a', { href: '#comps-' + c.id }, selo(c.tier), ' ' + c.nome));
      det.replaceChildren(el('div', { class: 'topo2' }, el('img', { src: iconeAug(k), alt: '' }), el('div', {}, el('h2', {}, nomeAug(k)), selo(letraAug.get(k)), el('small', {}, ' ' + RARIDADES[r]))), el('p', {}, textoAug(k)),
        ...(muda.length ? [el('h3', {}, 'Comp que ele libera'), ...muda.map(liga)] : []), ...(usos.length ? [el('h3', {}, 'Comps que aproveitam'), ...usos.map(liga)] : muda.length ? [] : [el('p', { class: 'nota' }, 'Nenhuma comp do guia cita este.')]));
    };
    const botao = (k, r) => el('button', { class: 'degrau-item', 'aria-pressed': false, 'data-k': k, title: textoAug(k), onclick: e => { ver(k, r, e.currentTarget); if (innerWidth < 901) det.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, el('img', { src: iconeAug(k), alt: '', loading: 'lazy' }), el('span', {}, nomeAug(k)));
    lista.append(...LETRAS.map(l => el('section', { class: 'degrau t' + l }, el('h2', { 'aria-label': 'Tier ' + l }, el('span', {}, l)), el('div', { class: 'niveis3' }, NIVEIS.map(r => el('div', { class: 'nivel n-' + r, 'data-nivel': r }, el('h3', {}, RARIDADES[r]), el('div', { class: 'pecas' }, T.aprimoramentos[r][l].length ? T.aprimoramentos[r][l].map(k => botao(k, r)) : el('p', { class: 'nota' }, 'Nenhum neste tier.'))))))));
    const semTier = NIVEIS.flatMap(r => (T.augsSemTier?.[r] || []).map(k => [k, r]));
    if (semTier.length) lista.append(el('section', { class: 'degrau', style: '--t:#8d86a8' }, el('h2', { 'aria-label': 'Sem tier' }, el('span', {}, '?')), el('div', {}, el('p', { class: 'nota' }, 'Estão no jogo, mas a fonte ainda não deu letra.'), el('div', { class: 'niveis3' }, NIVEIS.map(r => el('div', { class: 'nivel n-' + r, 'data-nivel': r }, el('h3', {}, RARIDADES[r]), el('div', { class: 'pecas' }, semTier.some(x => x[1] === r) ? semTier.filter(x => x[1] === r).map(x => botao(...x)) : el('p', { class: 'nota' }, 'Nenhum.'))))))));
    const q = el('input', { type: 'search', placeholder: 'Buscar por nome ou efeito, como ouro', 'aria-label': 'Buscar aprimoramento', id: 'qaug' });
    const chips = [['', 'Todos'], ...NIVEIS.map(r => [r, RARIDADES[r]])].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, onclick: () => { so = v; upd(); } }, n));
    const upd = () => {
      const t = q.value.trim(), ok = t && new Set(Nucleo.buscarAug(t).filter(x => x[1] !== 'nivel').map(x => x[0])); let n = 0; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === so)); lista.classList.toggle('sozinho', !!so);
      lista.querySelectorAll('.nivel').forEach(d => { d.hidden = !!so && d.dataset.nivel !== so; d.querySelectorAll('.degrau-item').forEach(b => { b.hidden = !!ok && !ok.has(b.dataset.k); if (!d.hidden && !b.hidden) n++; }); });
      conta.textContent = n ? `${n} ${n === 1 ? 'aprimoramento' : 'aprimoramentos'}. Clique em um para ler o efeito e ver as comps.` : 'Nenhum aprimoramento com esse nome ou efeito.';
      if (!lista.querySelector('.nivel:not([hidden]) [aria-pressed=true]:not([hidden])')) { const d = lista.querySelector('.nivel:not([hidden]) .degrau-item:not([hidden])'); if (d) ver(d.dataset.k, d.closest('.nivel').dataset.nivel, d); }
    };
    q.addEventListener('input', upd); upd();
    return [band(el('h1', {}, 'Aprimoramentos por tier'), fonte(), el('div', { class: 'filtros' }, q, el('div', { class: 'chips', role: 'group', 'aria-label': 'Nível do aprimoramento' }, chips), el('div', { class: 'chips', role: 'group', 'aria-label': 'Ir para o tier' }, LETRAS.map((l, i) => el('button', { class: 'tab pula t' + l, title: 'Ir para o tier ' + l, onclick: () => lista.children[i].scrollIntoView({ behavior: 'smooth' }) }, l))), conta), el('div', { class: 'comdetalhe' }, lista, det)), comoLer()];
  }
  function pagina(aba) {
    if (!T.tiers) return [band(el('h1', {}, 'Tiers'), el('p', {}, 'Os tiers ainda não chegaram neste pacote de dados.'))];
    const a = ABAS[aba] ? aba : 'comps', lista = el('div', { class: 'escada' }), det = el('aside', { class: 'ficha detalhe explica', role: 'status' });
    const grupos = a === 'comps' ? {} : T.tiers.itens[a];
    const ver = (k, b) => {
      lista.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b?.setAttribute('aria-pressed', true);
      const usos = onde(k, a), i = T.itens.find(x => x.nome === k);
      det.replaceChildren(el('div', { class: 'topo2' }, icone(k), el('div', {}, el('h2', {}, nomeItem(k)), selo(letras.get(k)))),
        el('p', {}, i ? i.efeito + '.' : ''), el('h3', {}, 'Onde aproveitar'), ...(usos.length ? usos.map(([c, t]) => el('p', { class: 'uso1' }, el('a', { href: '#comps-' + c.id }, t))) : [el('p', { class: 'nota' }, 'Nenhuma comp do guia cita este.')]));
    };
    const botao = k => el('button', { class: 'degrau-item', 'aria-pressed': false, 'data-busca': limpo(nomeItem(k)), title: dica(k), onclick: e => { ver(k, e.currentTarget); if (innerWidth < 901) det.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, icone(k), el('span', {}, nomeItem(k)));
    if (a !== 'comps') lista.replaceChildren(...LETRAS.map(l => el('section', { class: 'degrau t' + l }, el('h2', { 'aria-label': 'Tier ' + l }, l), el('div', { class: 'pecas' }, grupos[l]?.length ? grupos[l].map(botao) : el('p', { class: 'nota' }, 'A fonte não pôs nenhum neste tier.')))));
    const q = el('input', { type: 'search', placeholder: 'Buscar pelo nome', 'aria-label': 'Buscar pelo nome', id: 'qtier' });
    q.addEventListener('input', () => lista.querySelectorAll('.degrau-item').forEach(b => { b.hidden = !b.dataset.busca.includes(limpo(q.value)); }));
    const primeiro = a !== 'comps' && LETRAS.map(l => grupos[l]?.[0]).find(Boolean); if (primeiro) ver(primeiro, lista.querySelector('.degrau-item'));
    return [band(el('h1', {}, `Tiers do patch ${T.tiers.patch}`), fonte(),
      el('nav', { class: 'vizinhas abatier', 'aria-label': 'Tipo de tier' }, Object.entries(ABAS).map(([k, n]) => el('a', { href: '#tiers-' + k, ...(k === a ? { 'aria-current': 'page' } : {}) }, n)), el('a', { href: '#aprimoramentos' }, 'Aprimoramentos')),
      ...(a === 'comps' ? mapa() : [el('div', { class: 'filtros' }, q, el('p', { class: 'nota' }, DIZ[a])), el('div', { class: 'comdetalhe' }, lista, det)])),
    comoLer()];
  }
  return { pagina, aprimoramentos, fonte };
};
