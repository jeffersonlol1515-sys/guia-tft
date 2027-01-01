// Seções de "Itens & Emblemas" que vêm depois dos itens normais: radiantes e artefatos, e emblemas. Receitas e efeitos: site/textos.js, dos dados do jogo. Campeões e comps: os do guia.
window.PaginaEspeciais = ({ band, claro, limpo, slug, rosto, fonte }) => {
  const { T, el, LETRAS, letras, letraAug, selo, nomeItem, nomeTrait, nomeAug, textoAug, iconeAug, icone, porNome } = Nucleo;
  const { receitas = {}, textos = {} } = window.TFT_ESPECIAIS || {}, GRUPOS = { artefatos: 'Artefatos', radiantes: 'Radiantes' };
  const SECOES = { normais: 'Itens normais', artefatos: 'Radiantes e Artefatos', emblemas: 'Emblemas' }, desce = (k, behavior) => document.getElementById('sec-' + k)?.scrollIntoView({ behavior });
  // Atalhos que rolam até cada seção. Repetem no começo de cada uma, para não precisar voltar ao topo.
  const atalhos = a => el('div', { class: 'chips atalhos-esp', role: 'group', 'aria-label': 'Ir para' }, Object.entries(SECOES).map(([k, n]) => el('button', { class: 'tab', ...(k === a ? { 'aria-current': 'true' } : {}), onclick: () => desce(k, 'smooth') }, n)));
  const busca = (id, dica) => el('input', { type: 'search', placeholder: dica, 'aria-label': dica, id }), liga = c => el('a', { href: '#comps-' + c.id }, selo(c.tier), ' ' + c.nome);
  const letraSel = l => el('h2', { 'aria-label': 'Tier ' + l }, el('span', {}, l));
  const pular = lista => el('div', { class: 'chips', role: 'group', 'aria-label': 'Ir para o tier' }, [...lista.children].map(s => el('button', { class: 'tab pula t' + s.dataset.tier, title: 'Ir para o tier ' + s.dataset.tier, onclick: () => s.scrollIntoView({ behavior: 'smooth' }) }, s.dataset.tier)));
  const efeito = n => (textos[n] || '').split('\n').filter(Boolean).map(t => el('p', {}, t));

  // campeão -> comps em que ele leva a peça, dos mais citados aos menos
  const quemUsa = (n, g) => { const m = new Map(); for (const c of T.comps) for (const [q, e] of Object.entries(c.especiais || {})) if (e[g]?.includes(n)) m.set(q, [...(m.get(q) || []), c]); return [...m].sort((a, b) => b[1].length - a[1].length); };
  function especiais(aba) {
    let so = aba === 'radiantes' ? aba : ''; const lista = el('div', { class: 'escada' }), det = el('aside', { class: 'ficha detalhe explica', role: 'status' }), conta = el('p', { class: 'nota', role: 'status' });
    const ver = b => {
      const { nome: n, g, quem } = b.peca; lista.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b.setAttribute('aria-pressed', true);
      const base = g === 'radiantes' ? n.replace('Radiant ', '') : '';
      det.replaceChildren(el('div', { class: 'topo2' }, icone(n), el('div', {}, el('h2', {}, nomeItem(n)), selo(letras.get(n)), el('small', {}, g === 'artefatos' ? ' Artefato' : ' Radiante'))), ...efeito(n),
        ...(base ? [el('p', { class: 'nota' }, 'Versão mais forte de ', el('a', { href: '#itens-' + slug(base) }, nomeItem(base)), '.')] : []), el('h3', {}, 'Melhores campeões'),
        ...(quem.length ? quem.map(([q, cs]) => el('div', { class: 'usa-esp' }, el('a', { href: '#campeoes-' + slug(q) }, rosto(q)), el('div', {}, el('b', {}, q), cs.map(c => el('p', {}, liga(c)))))) : [el('p', { class: 'nota' }, 'Nenhuma comp do guia cita este.')]));
    };
    const linha = (n, g) => {
      const quem = quemUsa(n, g), b = el('button', { class: 'peca-esp', 'aria-pressed': false, onclick: () => { ver(b); if (innerWidth < 901) det.scrollIntoView({ block: 'start', behavior: 'smooth' }); } },
        icone(n), el('span', { class: 'nome-esp' }, nomeItem(n)), el('span', { class: 'rostos' }, quem.slice(0, 4).map(([q]) => rosto(q)), quem.length > 4 ? el('small', {}, '+' + (quem.length - 4)) : null));
      b.peca = { nome: n, g, quem, chave: limpo([nomeItem(n), n, ...quem.map(x => x[0])].join(' ')) }; return b;
    };
    lista.append(...LETRAS.filter(l => Object.keys(GRUPOS).some(g => T.tiers.itens[g]?.[l]?.length)).map(l => el('section', { class: 'degrau alto t' + l, 'data-tier': l }, letraSel(l), el('div', { class: 'lados-esp' }, Object.entries(GRUPOS).map(([g, nome]) => el('div', { 'data-grupo': g }, el('h3', {}, nome), (T.tiers.itens[g]?.[l] || []).map(n => linha(n, g)), el('p', { class: 'nota nada-esp', hidden: '' }, 'Nenhum neste tier.')))))));
    const q = busca('qesp', 'Buscar item ou campeão'), chips = [['', 'Todos'], ...Object.entries(GRUPOS)].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, onclick: () => { so = v; upd(); } }, n));
    const upd = () => {
      const t = limpo(q.value).trim(); let n = 0; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === so)); lista.classList.toggle('sozinho', !!so);
      lista.querySelectorAll('[data-grupo]').forEach(d => { d.hidden = !!so && d.dataset.grupo !== so; let k = 0; d.querySelectorAll('.peca-esp').forEach(b => { b.hidden = !b.peca.chave.includes(t); if (!b.hidden) k++; }); d.querySelector('.nada-esp').hidden = k > 0; if (!d.hidden) n += k; });
      conta.textContent = n ? `${n} ${n === 1 ? 'item' : 'itens'}. Os rostos são os campeões em que ele fica melhor. Clique para ver o efeito e as comps.` : 'Nenhum item ou campeão com esse nome.';
      if (!lista.querySelector('[data-grupo]:not([hidden]) .peca-esp[aria-pressed=true]:not([hidden])')) { const b = lista.querySelector('[data-grupo]:not([hidden]) .peca-esp:not([hidden])'); if (b) ver(b); }
    };
    q.addEventListener('input', upd); upd();
    return [band(el('h2', { id: 'sec-artefatos' }, 'Radiantes e Artefatos'), atalhos('artefatos'), fonte(), el('div', { class: 'filtros' }, q, el('div', { class: 'chips', role: 'group', 'aria-label': 'Tipo de item' }, chips), pular(lista), conta), el('div', { class: 'comdetalhe' }, lista, det)),
      claro(el('h3', {}, 'De onde vêm'), el('p', {}, 'Artefatos e itens radiantes não se fazem com componentes. Eles chegam prontos, por aprimoramentos e recompensas da partida.'), el('p', { class: 'nota' }, 'Artefatos por campeão seguem os autores citados na página de Tiers. Radiantes por campeão são leitura nossa: a versão radiante dos itens que ele já usa na comp.'))];
  }

  // Emblemas
  const AUGS = Object.values(T.aprimoramentos || {}).flatMap(r => Object.values(r).flat()), daAcaso = AUGS.filter(k => /emblemas? aleat/i.test(textoAug(k)));
  const dao = tr => { const nome = nomeTrait(tr).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), r = new RegExp(`Emblema d[eo] ${nome}(?![\\p{L}'])`, 'u'); return AUGS.filter(k => r.test(textoAug(k))); };
  const chipAug = k => el('a', { class: 'aug-esp', href: '#aprimoramentos', title: textoAug(k) }, el('img', { src: iconeAug(k), alt: '', loading: 'lazy' }), el('span', {}, nomeAug(k)), selo(letraAug.get(k)));
  // Sem indicação da fonte: quem não tem a trait, está sem itens na comp e custa mais. Regra nossa, avisada na página.
  const sugere = (c, tr) => c.fases.final.map(u => porNome.get(u.nome)).filter(x => x && x.nome !== 'Tibbers' && !x.traits.includes(tr) && !c.itens[x.nome]?.length).sort((a, b) => b.custo - a.custo)[0]?.nome;
  // Emblema que nenhuma comp do guia usa: campeões indicados pela SeeMeta em 01/01/2027.
  const SOLTOS = { 'True Damage Emblem': ['Yone', 'Evelynn', 'Xayah'] };
  function emblemas() {
    let so = ''; const lista = el('div', { class: 'escada' }), conta = el('p', { class: 'nota', role: 'status' });
    const cartao = n => {
      const tr = n.slice(0, -7), rec = receitas[n] || null, faz = !!rec?.length, augs = dao(tr);
      const usos = T.comps.flatMap(c => (c.emblemas || []).filter(e => e.nome === n).map(e => ({ c, quem: e.quem || sugere(c, tr), fonte: !!e.quem, sobe: e.sobe }))).sort((a, b) => b.fonte - a.fonte);
      const ideais = [...new Set(usos.length ? usos.filter(u => u.fonte).map(u => u.quem) : (SOLTOS[n] || []).filter(q => porNome.has(q) && !porNome.get(q).traits.includes(tr)))], outros = [...new Set(usos.filter(u => !u.fonte && u.quem).map(u => u.quem))].filter(q => !ideais.includes(q)).slice(0, 5);
      const faces = (t, l) => l.length ? [el('h4', {}, t), el('div', { class: 'faces-esp' }, l.map(q => el('a', { href: '#campeoes-' + slug(q) }, rosto(q), el('span', {}, q))))] : [];
      const uso = u => el('li', {}, liga(u.c), el('small', {}, [u.quem ? `em ${u.quem}` : '', u.sobe ? `chega a ${u.sobe} de ${nomeTrait(tr)}` : ''].filter(Boolean).join(', ')));
      const k = el('article', { class: 'ficha emb-esp', id: 'emb-' + slug(tr) }, el('div', { class: 'topo2' }, icone(n), el('h3', {}, nomeItem(n)), selo(letras.get(n))),
        rec === null ? null : faz ? el('div', { class: 'receita-esp' }, rec.map((r, i) => [i ? el('b', {}, '+') : null, el('span', {}, icone(r), nomeItem(r))]).flat()) : el('p', { class: 'naocria-esp' }, el('b', {}, 'Não se cria. '), 'Só vem pronto.'),
        ...faces('Ideal em', ideais), ...faces(ideais.length ? 'Também cabe em' : 'Cabe em', outros),
        el('h4', {}, 'Comps'), usos.length ? el('ul', {}, usos.slice(0, 3).map(uso)) : el('p', { class: 'nota' }, 'Nenhuma comp do guia depende dele.'),
        usos.length > 3 ? el('details', {}, el('summary', {}, `Mais ${usos.length - 3} ${usos.length === 4 ? 'comp' : 'comps'}`), el('ul', {}, usos.slice(3).map(uso))) : null,
        augs.length ? [el('h4', {}, 'Aprimoramentos que dão'), el('div', { class: 'augs-esp' }, augs.map(chipAug))] : !faz ? [el('p', { class: 'nota' }, 'Nenhum aprimoramento da lista entrega este emblema pelo nome.')] : null);
      k.dados = { faz, chave: limpo([nomeItem(n), n, ...ideais, ...outros, ...usos.map(u => u.c.nome)].join(' ')) }; return k;
    };
    lista.append(...LETRAS.filter(l => T.tiers.itens.emblemas?.[l]?.length).map(l => el('section', { class: 'degrau alto t' + l, 'data-tier': l }, letraSel(l), el('div', { class: 'cartoes-esp' }, T.tiers.itens.emblemas[l].map(cartao)))));
    const q = busca('qemb', 'Emblema ou campeão'), chips = [['', 'Todos'], ['faz', 'Dá para criar'], ['nao', 'Não se cria']].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, onclick: () => { so = v; upd(); } }, n));
    const upd = () => {
      const t = limpo(q.value).trim(); let n = 0; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === so));
      lista.querySelectorAll('.degrau').forEach(d => { let k = 0; d.querySelectorAll('.emb-esp').forEach(c => { c.hidden = !c.dados.chave.includes(t) || !!so && c.dados.faz !== (so === 'faz'); if (!c.hidden) k++; }); d.hidden = !k; n += k; });
      conta.textContent = n ? `${n} ${n === 1 ? 'emblema' : 'emblemas'}.` : 'Nada com esse nome.';
    };
    q.addEventListener('input', upd); upd();
    return [band(el('h2', { id: 'sec-emblemas' }, 'Emblemas'), atalhos('emblemas'), el('p', {}, 'O emblema dá a trait para quem não tem. Crie com ', nomeItem('Spatula'), ' ou ', nomeItem('Frying Pan'), ' e mais um componente.'), fonte(), el('div', { class: 'filtros' }, q, el('div', { class: 'chips', role: 'group', 'aria-label': 'Como conseguir' }, chips), pular(lista), conta), lista),
      claro(...(daAcaso.length ? [el('h3', {}, 'Aprimoramentos que dão um emblema ao acaso'), el('div', { class: 'augs-esp' }, daAcaso.map(chipAug))] : []), el('h3', {}, 'Como ler'), el('p', {}, '"Ideal em" é a indicação dos autores citados na página de Tiers. "Cabe em" é sugestão nossa: alguém da comp sem a trait e sem itens próprios. Não use em quem já tem a trait.'), el('p', { class: 'nota' }, `Receitas dos dados do jogo, Set ${T.set}.`))];
  }
  // id: artefatos, radiantes ou emblemas abre a página já naquela seção.
  const secoes = id => { const k = id === 'radiantes' ? 'artefatos' : id; if (k === 'artefatos' || k === 'emblemas') setTimeout(() => desce(k, 'instant'), 80); return T.tiers ? [...especiais(id), ...emblemas()] : []; };
  // Emblemas que se criam, no formato dos itens normais, para a tabela de componentes.
  const criaveis = Object.entries(receitas).filter(([, r]) => r.length).map(([nome, receita]) => ({ nome, receita, emblema: true, efeito: `Dá a trait ${nomeTrait(nome.slice(0, -7))} para quem não tem` }));
  const comEmblema = n => T.comps.flatMap(c => (c.emblemas || []).filter(e => e.nome === n).map(e => [e.quem || sugere(c, n.slice(0, -7)), c]));
  return { atalhos, secoes, criaveis, comEmblema };
};
