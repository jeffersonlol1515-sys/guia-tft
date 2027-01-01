// Página de tiers: comps, itens e aprimoramentos de S a D. Letras fixas por patch, vindas dos sites citados no fim da página.
window.PaginaTiers = ({ band, claro, cartaz, limpo, dia }) => {
  const { T, el, LETRAS, RARIDADES, letras, letraAug, selo, comSelo, dica, nomeItem, nomeAug, textoAug, iconeAug, cor, icone } = Nucleo;
  const ABAS = { comps: 'Comps', completos: 'Itens completos', artefatos: 'Artefatos', radiantes: 'Radiantes', emblemas: 'Emblemas', prata: 'Aprimoramentos prata', ouro: 'Aprimoramentos ouro', prismatico: 'Aprimoramentos prismáticos' };
  const DIZ = { comps: 'As 12 comps do guia. Clique para abrir.', completos: 'Itens feitos com dois componentes.', artefatos: 'Clique para ver em quem usar.', radiantes: 'Versões radiantes dos itens completos.', emblemas: 'Clique para ver as comps que aproveitam.', prata: 'Clique para ler o efeito.', ouro: 'Clique para ler o efeito.', prismatico: 'Clique para ler o efeito.' };
  const link = f => el('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.nome);
  const fonte = () => el('p', { class: 'nota' }, 'As letras são a opinião dos autores de ', link(T.tiers.fontes.principal), ` para o patch ${T.tiers.patch}, conferidas em ${dia(T.tiers.conferido)}. Não são taxa de vitória nem colocação.`);
  // Quem aproveita a peça, pelas comps do guia.
  const onde = (n, tipo) => T.comps.flatMap(c => tipo === 'emblemas' ? (c.emblemas || []).filter(e => e.nome === n).map(e => [c, e.quem ? `${e.quem} em ${c.nome}` : c.nome])
    : tipo === 'completos' ? Object.keys(c.itens).filter(k => c.itens[k].includes(n) || c.alternativas[k]?.includes(n)).map(k => [c, `${k} em ${c.nome}`])
      : Object.entries(c.especiais || {}).filter(([, g]) => g[tipo]?.includes(n)).map(([k]) => [c, `${k} em ${c.nome}`]));
  function pagina(aba) {
    if (!T.tiers) return [band(el('h1', {}, 'Tiers'), el('p', {}, 'Os tiers ainda não chegaram neste pacote de dados.'))];
    const a = ABAS[aba] ? aba : 'comps', ehAug = !!RARIDADES[a], lista = el('div', { class: 'escada' }), det = el('aside', { class: 'ficha detalhe explica', role: 'status' });
    const grupos = a === 'comps' ? Object.fromEntries(LETRAS.map(l => [l, T.comps.filter(c => c.tier === l)])) : ehAug ? T.aprimoramentos[a] : T.tiers.itens[a];
    const ver = (k, b) => {
      lista.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b?.setAttribute('aria-pressed', true);
      const usos = ehAug ? T.comps.filter(c => c.aprimoramentos[a]?.includes(k)).map(c => [c, c.nome]) : onde(k, a), i = T.itens.find(x => x.nome === k);
      det.replaceChildren(el('div', { class: 'topo2' }, ehAug ? el('img', { src: iconeAug(k), alt: '' }) : icone(k), el('div', {}, el('h2', {}, ehAug ? nomeAug(k) : nomeItem(k)), selo(ehAug ? letraAug.get(k) : letras.get(k)))),
        el('p', {}, ehAug ? textoAug(k) : i ? i.efeito + '.' : ''), el('h3', {}, 'Onde aproveitar'), ...(usos.length ? usos.map(([c, t]) => el('p', { class: 'uso1' }, el('a', { href: '#comps-' + c.id }, t))) : [el('p', { class: 'nota' }, 'Nenhuma comp do guia cita este.')]));
    };
    const botao = k => el('button', { class: 'degrau-item', 'aria-pressed': false, 'data-busca': limpo(ehAug ? nomeAug(k) : nomeItem(k)), title: ehAug ? textoAug(k) : dica(k), onclick: e => { ver(k, e.currentTarget); if (innerWidth < 901) det.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, ehAug ? el('img', { src: iconeAug(k), alt: '', loading: 'lazy' }) : icone(k), el('span', {}, ehAug ? nomeAug(k) : nomeItem(k)));
    lista.replaceChildren(...LETRAS.map(l => el('section', { class: 'degrau t' + l }, el('h2', { 'aria-label': 'Tier ' + l }, l), el('div', { class: a === 'comps' ? 'cartazes' : 'pecas' }, grupos[l]?.length ? grupos[l].map(a === 'comps' ? cartaz : botao) : el('p', { class: 'nota' }, a === 'comps' ? 'Nenhuma comp do guia está neste tier.' : 'A fonte não pôs nenhum neste tier.')))));
    const q = el('input', { type: 'search', placeholder: 'Buscar pelo nome', 'aria-label': 'Buscar pelo nome', id: 'qtier' });
    q.addEventListener('input', () => lista.querySelectorAll('.degrau-item').forEach(b => { b.hidden = !b.dataset.busca.includes(limpo(q.value)); }));
    const primeiro = a !== 'comps' && LETRAS.map(l => grupos[l]?.[0]).find(Boolean); if (primeiro) ver(primeiro, lista.querySelector('.degrau-item'));
    return [band(el('h1', {}, `Tiers do patch ${T.tiers.patch}`), fonte(),
      el('nav', { class: 'vizinhas abatier', 'aria-label': 'Tipo de tier' }, Object.entries(ABAS).map(([k, n]) => el('a', { href: '#tiers-' + k, ...(k === a ? { 'aria-current': 'page' } : {}) }, n))),
      el('div', { class: 'filtros' }, a === 'comps' ? null : q, el('p', { class: 'nota' }, DIZ[a])), a === 'comps' ? lista : el('div', { class: 'comdetalhe' }, lista, det)),
    claro(el('h3', {}, 'Como ler'), el('p', {}, 'S é o mais forte e D o mais fraco, sempre dentro do mesmo grupo. Um item B que encaixa no seu carregador rende mais do que um S que ninguém no seu time aproveita.'),
      el('p', { class: 'nota' }, link(T.tiers.fontes.principal), ' classifica de S a C. Só nos aprimoramentos existe D: são os que ela pôs em C e ', link(T.tiers.fontes.d), ' pôs em D. Indicações de artefatos e emblemas: ', ...T.tiers.outras.flatMap((f, i) => [i ? ', ' : '', link(f)]), '. Radiantes por campeão e emblemas por sinergia são leitura nossa.'))];
  }
  return { pagina, fonte };
};
