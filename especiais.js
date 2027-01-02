// Seções de "Itens & Emblemas" que vêm depois dos itens normais: radiantes e artefatos, e emblemas. Receitas e efeitos: site/textos.js, dos dados do jogo. Campeões e comps: os do guia.
window.PaginaEspeciais = ({ band, claro, limpo, slug, rosto, fonte }) => {
  const { T, el, LETRAS, letras, letraAug, selo, nomeItem, nomeTrait, nomeAug, textoAug, iconeAug, icone, porNome, retrato, cor } = Nucleo;
  const { receitas = {}, textos = {} } = window.TFT_ESPECIAIS || {}, GRUPOS = { artefatos: 'Artefatos', radiantes: 'Radiantes' };
  const SECOES = { normais: 'Itens normais', artefatos: 'Radiantes e Artefatos', suporte: 'Suporte', emblemas: 'Emblemas' }, desce = (k, behavior) => document.getElementById('sec-' + k)?.scrollIntoView({ behavior });
  // Itens de suporte: só vêm do aprimoramento de mesmo nome. Sem letra geral, porque a fonte não classifica. A letra por campeão é nossa (NotaSuporte em app/nota.js).
  const SUPORTE = (window.TFT_ESPECIAIS?.suporte || []).filter(n => window.TFT_ICONES?.itens[n]);
  let abreEspecial = () => {};
  const curto = n => n.replace(' & Willump', '').replace('True Damage ', 'TD ').replace(' Glasc', ''), ordem = l => l ? 'SABCD'.indexOf(l) : 9;
  // Uma comp como na faixa do overlay: nome, retratos, itens e o nome de cada campeão. usam: quem leva a peça aqui.
  const kit = (c, q, n) => { const l = c.itens[q] || [], base = n.replace('Radiant ', ''); return l.includes(n) ? l : l.includes(base) ? l.map(x => x === base ? n : x) : (letras.has(n) || SUPORTE.includes(n)) && !T.itens.some(i => i.nome === n) ? [n, ...l.slice(0, 2)] : l; };
  function comoFaixa(c, usam, n, texto, mini) {
    const us = c.fases.final.map(u => u.nome).sort((a, b) => usam.includes(b) - usam.includes(a) || (b === c.carregador) - (a === c.carregador) || !!c.itens[b]?.length - !!c.itens[a]?.length || porNome.get(a).custo - porNome.get(b).custo);
    return el('a', { class: 'comp-esp' + (mini ? ' enxuta' : ''), href: '#comps-' + c.id }, el('div', { class: 'nome-comp' }, selo(c.tier), el('b', {}, c.nome), texto ? el('small', {}, texto) : ''),
      el('div', { class: 'peoes-esp' }, us.map(q => el('div', { class: 'peao-esp' + (usam.includes(q) ? ' usa' : ''), style: '--c:' + cor(q) }, retrato(q), mini ? '' : el('div', { class: 'mini-itens' }, (usam.includes(q) ? kit(c, q, n) : c.itens[q] || []).slice(0, 3).map(x => { const i = icone(x); if (x === n) i.classList.add('este'); return i; })), mini ? '' : el('b', {}, curto(q))))));
  }
  // pares: [campeão ou vazio, comp]. Uma linha por comp, as melhores primeiro; as que dependem de um aprimoramento ficam no fim.
  function compsQueUsam(n, pares, quantas = 4) {
    const m = new Map(); for (const [q, c] of pares) m.set(c, [...(m.get(c) || []), ...(q ? [q] : [])]);
    const l = [...m].sort((a, b) => !!a[0].condicao - !!b[0].condicao || ordem(a[0].tier) - ordem(b[0].tier)), cx = el('div', { class: 'comps-esp' });
    const alt = (c, q) => T.itens.some(i => i.nome === n) && !c.itens[q]?.includes(n) ? q + ', como alternativa' : q, linha = ([c, qs]) => comoFaixa(c, qs, n, qs.map(q => alt(c, q)).join(' e '));
    cx.append(...l.slice(0, quantas).map(linha)); if (l.length > quantas) { const b = el('button', { class: 'acao', onclick: () => b.replaceWith(...l.slice(quantas).map(linha)) }, `Ver todas as ${l.length} comps`); cx.append(b); }
    return [el('h3', {}, 'Comps que usam'), l.length ? cx : el('p', { class: 'nota' }, 'Nenhuma comp do guia usa este item.')];
  }
  // Letra do item em cada campeão: a melhor entre as comps dele. A regra é a mesma da página da comp (app/nota.js), e é nossa.
  let notaItem = null; const notas = new Map(), FORA = { itens: {}, alternativas: {}, especiais: {}, emblemas: [] };
  function tierEm(q, n) {
    const k = q + '|' + n; if (notas.has(k)) return notas.get(k);
    notaItem ||= window.NotaItem({ T, Nucleo }); let m = null;
    for (const c of T.comps) if (c.fases.final.some(u => u.nome === q)) { const x = notaItem(c, q, n); if (!m || ordem(x.letra) < ordem(m.letra)) m = { ...x, c }; if (m.letra === 'S') break; }
    m ||= { ...notaItem(FORA, q, n), c: null };
    const em = m.c ? 'em ' + m.c.nome : '', r = { q, letra: m.letra, porque: SUPORTE.includes(n) && m.c ? `${m.porque}, ${em}` : { 'Ideal nesta comp': 'Ideal ' + em, 'Alternativa nesta comp': 'Alternativa ' + em, 'Artefato indicado': 'Indicado ' + em, 'Indicado aqui para esta comp': 'Indicado ' + em, 'Ajuda esta comp': 'Ajuda a comp ' + (m.c?.nome || ''), 'A trait não entra nesta comp': 'A trait não entra nas comps deste campeão' }[m.porque] || m.porque };
    notas.set(k, r); return r;
  }
  // Os campeões de S a D, com busca. so: limita os que aparecem antes da busca (emblemas, em que quase todos da comp teriam a mesma letra).
  function tierPorCampeao(n, so) {
    if (!window.NotaItem || n.startsWith('Tactician')) return [];
    const todos = T.campeoes.filter(c => c.nome !== 'Tibbers').map(c => c.nome), vistos = so ? [...new Set(so)] : todos, cx = el('div', { class: 'notas-esp' }), diz = el('p', { class: 'diz-esp', role: 'status', hidden: '' }); let tudo = false;
    const q = el('input', { type: 'search', placeholder: 'Buscar campeão', 'aria-label': 'Buscar campeão para ver o tier deste item nele', autocomplete: 'off' });
    const conta = x => { diz.hidden = false; diz.replaceChildren(selo(x.letra) || '', el('b', {}, ' ' + x.q + ': '), x.porque + '. ', el('a', { href: '#campeoes-' + slug(x.q) }, 'Ver campeão')); };
    const cara = x => el('button', { title: `${x.q}: ${x.porque}`, onclick: () => conta(x) }, rosto(x.q), el('span', {}, curto(x.q)));
    const grupo = (l, xs) => el('div', { class: 'nota-esp t' + l }, el('b', { 'aria-label': 'Tier ' + l }, l), el('div', {}, xs.map(cara)));
    const upd = () => {
      const t = limpo(q.value).trim(); diz.hidden = true; const r = (t ? todos.filter(c => limpo(c).includes(t)) : vistos).map(c => tierEm(c, n)).filter(x => x.letra).sort((a, b) => porNome.get(a.q).custo - porNome.get(b.q).custo);
      const mostra = LETRAS.filter(l => t || tudo || so || 'SA'.includes(l)).map(l => [l, r.filter(x => x.letra === l)]).filter(x => x[1].length), resto = t || tudo || so ? 0 : r.filter(x => !'SA'.includes(x.letra)).length;
      cx.replaceChildren(...mostra.map(x => grupo(...x)), !r.length ? el('p', { class: 'nota' }, t ? 'Nenhum campeão com esse nome.' : 'Nenhum campeão indicado nas comps do guia. Busque um para ver a letra.') : '', resto ? el('button', { class: 'acao', onclick: () => { tudo = true; upd(); } }, `Ver também B, C e D (${resto})`) : '');
      if (t && r.length === 1) conta(r[0]);
    };
    q.addEventListener('input', upd); upd();
    return [el('div', { class: 'topo-esp' }, el('h3', {}, 'Tier em cada campeão'), q), cx, diz, el('p', { class: 'nota' }, 'Letra por campeão é sugestão nossa, pela melhor comp dele no guia. Toque em um para ver o motivo.')];
  }
  const liga = c => el('a', { href: '#comps-' + c.id }, selo(c.tier), ' ' + c.nome);
  const letraSel = l => el('h2', { 'aria-label': 'Tier ' + l }, el('span', {}, l));
  const pular = lista => el('div', { class: 'chips', role: 'group', 'aria-label': 'Ir para o tier' }, [...lista.children].map(s => el('button', { class: 'tab pula t' + s.dataset.tier, title: 'Ir para o tier ' + s.dataset.tier, onclick: () => s.scrollIntoView({ behavior: 'smooth' }) }, s.dataset.tier)));
  const efeito = n => (textos[n] || '').split('\n').filter(Boolean).map(t => el('p', {}, t));

  // campeão -> comps em que ele leva a peça, dos mais citados aos menos
  const quemUsa = (n, g) => { const m = new Map(); for (const c of T.comps) for (const [q, e] of Object.entries(c.especiais || {})) if (e[g]?.includes(n)) m.set(q, [...(m.get(q) || []), c]); return [...m].sort((a, b) => b[1].length - a[1].length); };
  const caras = (l, n) => el('span', { class: 'rostos' }, l.slice(0, 4).map(q => n && window.NotaItem ? el('span', { class: 'comnota' }, rosto(q), selo(tierEm(q, n).letra)) : rosto(q)), l.length > 4 ? el('small', {}, '+' + (l.length - 4)) : null);
  function especiais(aba) {
    let so = aba === 'radiantes' ? aba : ''; const lista = el('div', { class: 'escada' }), det = el('aside', { class: 'ficha detalhe explica', role: 'status' }), conta = el('p', { class: 'nota', role: 'status' });
    const ver = b => {
      const { nome: n, g, quem } = b.peca; lista.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b.setAttribute('aria-pressed', true);
      const base = g === 'radiantes' ? n.replace('Radiant ', '') : '';
      det.replaceChildren(el('div', { class: 'topo2' }, icone(n), el('div', {}, el('h2', {}, nomeItem(n)), selo(letras.get(n)), el('small', {}, g === 'artefatos' ? ' Artefato' : ' Radiante'))), ...efeito(n),
        ...(base ? [el('p', { class: 'nota' }, 'Versão mais forte de ', el('a', { href: '#itens-' + slug(base) }, nomeItem(base)), '.')] : []), ...tierPorCampeao(n), ...compsQueUsam(n, quem.flatMap(([q, cs]) => cs.map(c => [q, c]))));
    };
    const linha = (n, g) => {
      const quem = quemUsa(n, g), b = el('button', { class: 'peca-esp', 'aria-pressed': false, onclick: () => { ver(b); if (innerWidth < 901) det.scrollIntoView({ block: 'start', behavior: 'smooth' }); } },
        icone(n), el('span', { class: 'nome-esp' }, nomeItem(n)), caras(quem.map(x => x[0])));
      b.peca = { nome: n, g, quem }; return b;
    };
    lista.append(...LETRAS.filter(l => Object.keys(GRUPOS).some(g => T.tiers.itens[g]?.[l]?.length)).map(l => el('section', { class: 'degrau alto t' + l, 'data-tier': l }, letraSel(l), el('div', { class: 'lados-esp' }, Object.entries(GRUPOS).map(([g, nome]) => el('div', { 'data-grupo': g }, el('h3', {}, nome), (T.tiers.itens[g]?.[l] || []).map(n => linha(n, g)), el('p', { class: 'nota nada-esp', hidden: '' }, 'Nenhum neste tier.')))))));
    const chips = [['', 'Todos'], ...Object.entries(GRUPOS)].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, onclick: () => { so = v; upd(); } }, n));
    const upd = () => {
      let n = 0; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === so)); lista.classList.toggle('sozinho', !!so);
      lista.querySelectorAll('[data-grupo]').forEach(d => { d.hidden = !!so && d.dataset.grupo !== so; const k = d.querySelectorAll('.peca-esp').length; d.querySelector('.nada-esp').hidden = k > 0; if (!d.hidden) n += k; });
      conta.textContent = `${n} itens. Os rostos são os campeões em que ele fica melhor. Clique para ver o efeito e as comps.`;
      if (!lista.querySelector('[data-grupo]:not([hidden]) .peca-esp[aria-pressed=true]')) { const b = lista.querySelector('[data-grupo]:not([hidden]) .peca-esp'); if (b) ver(b); }
    };
    upd();
    abreEspecial = n => { so = ''; upd(); const b = [...lista.querySelectorAll('.peca-esp')].find(x => x.peca.nome === n); if (b) { ver(b); (innerWidth < 901 ? det : b).scrollIntoView({ block: innerWidth < 901 ? 'start' : 'center' }); } };
    return [band(el('h2', { id: 'sec-artefatos' }, 'Radiantes e Artefatos'), fonte(), el('div', { class: 'filtros' }, el('div', { class: 'chips', role: 'group', 'aria-label': 'Tipo de item' }, chips), pular(lista), conta), el('div', { class: 'comdetalhe' }, lista, det)),
      claro(el('h3', {}, 'De onde vêm'), el('p', {}, 'Artefatos e itens radiantes não se fazem com componentes. Eles chegam prontos, por aprimoramentos e recompensas da partida.'), el('p', { class: 'nota' }, 'Ao lado do artefato, os outros dois itens são os primeiros da comp, também sugestão nossa. Artefatos por campeão seguem os autores citados na página de Tiers. Radiantes por campeão são leitura nossa: a versão radiante dos itens que ele já usa na comp.'))];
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
      const usos = T.comps.flatMap(c => (c.emblemas || []).filter(e => e.nome === n).map(e => ({ c, quem: e.quem || sugere(c, tr), fonte: !!e.quem, sobe: e.sobe }))).sort((a, b) => b.fonte - a.fonte || ordem(a.c.tier) - ordem(b.c.tier));
      const ideais = [...new Set(usos.length ? usos.filter(u => u.fonte).map(u => u.quem) : (SOLTOS[n] || []).filter(q => porNome.has(q) && !porNome.get(q).traits.includes(tr)))], outros = [...new Set(usos.filter(u => !u.fonte && u.quem).map(u => u.quem))].filter(q => !ideais.includes(q)).slice(0, 5);
      const faces = (t, l) => l.length ? [el('h4', {}, t), el('div', { class: 'faces-esp' }, l.map(q => el('a', { href: '#campeoes-' + slug(q) }, rosto(q), el('span', {}, q))))] : [];
      const uso = u => comoFaixa(u.c, u.quem ? [u.quem] : [], n, [u.quem ? `em ${u.quem}` : '', u.sobe ? `chega a ${u.sobe} de ${nomeTrait(tr)}` : ''].filter(Boolean).join(', '), true);
      const k = el('article', { class: 'ficha emb-esp', id: 'emb-' + slug(tr) }, el('div', { class: 'topo2' }, icone(n), el('h3', {}, nomeItem(n)), selo(letras.get(n))),
        rec === null ? null : faz ? el('div', { class: 'receita-esp' }, rec.map((r, i) => [i ? el('b', {}, '+') : null, el('span', {}, icone(r), nomeItem(r))]).flat()) : el('p', { class: 'naocria-esp' }, el('b', {}, 'Não se cria. '), 'Só vem pronto.'),
        ...faces('Ideal em', ideais), ...faces(ideais.length ? 'Também cabe em' : 'Cabe em', outros),
        el('h4', {}, 'Comps'), usos.length ? el('div', { class: 'comps-esp' }, usos.slice(0, 3).map(uso)) : el('p', { class: 'nota' }, 'Nenhuma comp do guia depende dele.'),
        usos.length > 3 ? el('details', {}, el('summary', {}, `Mais ${usos.length - 3} ${usos.length === 4 ? 'comp' : 'comps'}`), el('div', { class: 'comps-esp' }, usos.slice(3).map(uso))) : null,
        augs.length ? [el('h4', {}, 'Aprimoramentos que dão'), el('div', { class: 'augs-esp' }, augs.map(chipAug))] : !faz ? [el('p', { class: 'nota' }, 'Nenhum aprimoramento da lista entrega este emblema pelo nome.')] : null);
      k.dados = { faz }; return k;
    };
    lista.append(...LETRAS.filter(l => T.tiers.itens.emblemas?.[l]?.length).map(l => el('section', { class: 'degrau alto t' + l, 'data-tier': l }, letraSel(l), el('div', { class: 'cartoes-esp' }, T.tiers.itens.emblemas[l].map(cartao)))));
    const chips = [['', 'Todos'], ['faz', 'Dá para criar'], ['nao', 'Não se cria']].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, onclick: () => { so = v; upd(); } }, n));
    const upd = () => {
      let n = 0; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === so));
      lista.querySelectorAll('.degrau').forEach(d => { let k = 0; d.querySelectorAll('.emb-esp').forEach(c => { c.hidden = !!so && c.dados.faz !== (so === 'faz'); if (!c.hidden) k++; }); d.hidden = !k; n += k; });
      conta.textContent = n ? `${n} ${n === 1 ? 'emblema' : 'emblemas'}.` : 'Nada com esse nome.';
    };
    upd();
    return [band(el('h2', { id: 'sec-emblemas' }, 'Emblemas'), el('p', {}, 'O emblema dá a trait para quem não tem. Crie com ', nomeItem('Spatula'), ' ou ', nomeItem('Frying Pan'), ' e mais um componente.'), fonte(), el('div', { class: 'filtros' }, el('div', { class: 'chips', role: 'group', 'aria-label': 'Como conseguir' }, chips), pular(lista), conta), lista),
      claro(...(daAcaso.length ? [el('h3', {}, 'Aprimoramentos que dão um emblema ao acaso'), el('div', { class: 'augs-esp' }, daAcaso.map(chipAug))] : []), el('h3', {}, 'Como ler'), el('p', {}, '"Ideal em" é a indicação dos autores citados na página de Tiers. "Cabe em" é sugestão nossa: alguém da comp sem a trait e sem itens próprios. Não use em quem já tem a trait.'), el('p', { class: 'nota' }, `Receitas dos dados do jogo, Set ${T.set}.`))];
  }
  // Em cada comp, quem leva melhor: primeiro as letras S, depois as A.
  const suporteEm = n => { notaItem ||= window.NotaItem({ T, Nucleo }); return T.comps.map(c => { const q = [...new Set(c.fases.final.map(u => u.nome))].map(q => [q, notaItem(c, q, n).letra]).sort((a, b) => ordem(a[1]) - ordem(b[1]))[0]; return { c, quem: q[0], letra: q[1] }; }).filter(u => 'SA'.includes(u.letra)).sort((a, b) => ordem(a.letra) - ordem(b.letra) || !!a.c.condicao - !!b.c.condicao || ordem(a.c.tier) - ordem(b.c.tier)); };
  function suporte() {
    if (!SUPORTE.length || !window.NotaItem) return [];
    const cartao = n => {
      const us = suporteEm(n), uso = u => comoFaixa(u.c, [u.quem], n, 'em ' + u.quem, true), vem = AUGS.filter(k => limpo(nomeAug(k)) === limpo(nomeItem(n)));
      return el('article', { class: 'ficha emb-esp', id: 'sup-' + slug(n) }, el('div', { class: 'topo2' }, icone(n), el('h3', {}, nomeItem(n))), ...efeito(n), vem.length ? [el('h4', {}, 'Aprimoramento que dá'), el('div', { class: 'augs-esp' }, vem.map(chipAug))] : null, ...tierPorCampeao(n, [...new Set(us.map(u => u.quem))]),
        el('h4', {}, 'Comps que aproveitam'), us.length ? el('div', { class: 'comps-esp' }, us.slice(0, 3).map(uso)) : el('p', { class: 'nota' }, 'Nenhuma comp do guia aproveita bem.'), us.length > 3 ? el('details', {}, el('summary', {}, `Mais ${us.length - 3} ${us.length === 4 ? 'comp' : 'comps'}`), el('div', { class: 'comps-esp' }, us.slice(3).map(uso))) : null);
    };
    return [band(el('h2', { id: 'sec-suporte' }, 'Itens de suporte'), el('p', {}, 'Não se fazem com componentes: cada um vem do aprimoramento de mesmo nome. O efeito também alcança quem está perto, então prefira um campeão sem item próprio, ao lado de quem aproveita.'), el('p', { class: 'nota' }, 'A fonte dos tiers não classifica estes quatro. As letras por campeão e as comps são sugestão nossa, pelo tabuleiro final de cada comp.'), el('div', { class: 'cartoes-esp' }, SUPORTE.map(cartao)))];
  }
  // id: artefatos, radiantes, suporte ou emblemas abre a página já naquela seção.
  const secoes = id => { const k = id === 'radiantes' ? 'artefatos' : id; if (['artefatos', 'suporte', 'emblemas'].includes(k)) setTimeout(() => desce(k, 'instant'), 80); return T.tiers ? [...especiais(id), ...suporte(), ...emblemas()] : []; };
  // Emblemas que se criam, no formato dos itens normais, para a tabela de componentes.
  const criaveis = Object.entries(receitas).filter(([, r]) => r.length).map(([nome, receita]) => ({ nome, receita, emblema: true, efeito: `Dá a trait ${nomeTrait(nome.slice(0, -7))} para quem não tem` }));
  const comEmblema = n => T.comps.flatMap(c => (c.emblemas || []).filter(e => e.nome === n).map(e => [e.quem || sugere(c, n.slice(0, -7)), c]));
  // Busca única da página: itens normais, componentes, radiantes, artefatos e emblemas, por nome, componente da receita ou campeão.
  function buscador(normais, abrirNormal) {
    const pc = (nome, tipo, quem, mais = []) => ({ nome, tipo, quem: [...new Set(quem.filter(Boolean))], titulo: limpo(nomeItem(nome) + ' ' + nome), chave: limpo([nomeItem(nome), nome, tipo, ...mais, ...quem.filter(Boolean)].join(' ')) });
    const usa = n => T.comps.flatMap(c => Object.keys(c.itens).filter(k => c.itens[k].includes(n) || c.alternativas[k]?.includes(n)).map(k => [k, c]));
    const conta = l => { const m = new Map(); for (const [q] of l) m.set(q, (m.get(q) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
    const lista = [...T.componentes.map(n => pc(n, 'Componente', [])), ...T.itens.map(i => { const u = usa(i.nome); return pc(i.nome, 'Item normal', conta(u), i.receita.map(nomeItem)); }),
      ...Object.keys(GRUPOS).flatMap(g => Object.values(T.tiers?.itens[g] || {}).flat().map(n => { const u = quemUsa(n, g); return pc(n, g === 'artefatos' ? 'Artefato' : 'Radiante', u.map(x => x[0])); })),
      ...SUPORTE.map(n => pc(n, 'Item de suporte', conta(suporteEm(n).map(u => [u.quem])))),
      ...Object.values(T.tiers?.itens.emblemas || {}).flat().map(n => { const u = comEmblema(n); return pc(n, 'Emblema', [...(u.length ? [] : SOLTOS[n] || []), ...conta(u)], (receitas[n] || []).map(nomeItem)); })];
    const dica = 'Buscar item, emblema ou campeão', q = el('input', { type: 'search', id: 'qitens', placeholder: dica, 'aria-label': dica, autocomplete: 'off' }), achados = el('section', { class: 'band achados-esp', hidden: '' }), corpo = el('div', {});
    const abrir = n => { const x = lista.find(y => y.nome === n); if (!x) return; q.value = ''; upd(); if (x.tipo === 'Emblema') { const c = document.getElementById('emb-' + slug(n.slice(0, -7))); if (c) { [...c.closest('.escada').parentNode.querySelectorAll('.filtros .tab')].find(b => b.dataset.v === '')?.click(); c.classList.add('achado-esp'); c.scrollIntoView({ block: 'start' }); } } else if (x.tipo === 'Item de suporte') { const c = document.getElementById('sup-' + slug(n)); c?.classList.add('achado-esp'); c?.scrollIntoView({ block: 'start' }); } else if (x.tipo === 'Artefato' || x.tipo === 'Radiante') abreEspecial(n); else abrirNormal(n, x.tipo === 'Componente'); };
    const upd = () => {
      let pular1 = false; const t = limpo(q.value).split(' ').filter(Boolean), ha = t.length > 0; if (ha && achados.hidden) { achados.hidden = false; corpo.hidden = true; pular1 = true; } else if (!ha) { achados.hidden = true; corpo.hidden = false; return; }
      const todo = x => t.every(p => x.titulo.includes(p)), r = lista.filter(x => t.every(p => x.chave.includes(p))).sort((a, b) => todo(b) - todo(a) || b.titulo.startsWith(t[0]) - a.titulo.startsWith(t[0]));
      // O campeão buscado aparece primeiro entre os rostos.
      const frente = l => [...l].sort((a, b) => t.some(p => limpo(b).includes(p)) - t.some(p => limpo(a).includes(p)));
      achados.replaceChildren(el('p', { class: 'nota', role: 'status' }, r.length ? `${r.length} ${r.length === 1 ? 'resultado' : 'resultados'}. Toque em um para abrir.` : 'Nada com esse nome em Itens & Emblemas.'),
        el('div', { class: 'grade-esp' }, r.map(x => el('button', { class: 'peca-esp', onclick: () => abrir(x.nome) }, icone(x.nome), el('span', { class: 'nome-esp' }, nomeItem(x.nome), el('small', {}, selo(letras.get(x.nome)), ' ' + x.tipo)), caras(frente(x.quem), x.nome)))));
      if (pular1) achados.scrollIntoView({ block: 'start' });
    };
    q.addEventListener('input', upd); q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; upd(); } else if (e.key === 'Enter') { const b = achados.querySelector('.peca-esp'); if (!achados.hidden && b) { q.blur(); b.click(); } } });
    const barra = el('div', { class: 'barra-esp' }, el('div', {}, q, el('div', { class: 'chips atalhos-esp', role: 'group', 'aria-label': 'Ir para' }, Object.entries(SECOES).map(([k, n]) => el('button', { class: 'tab', onclick: () => { q.value = ''; upd(); desce(k, 'smooth'); } }, n)))));
    corpo.append(...normais); return { partes: [barra, achados, corpo], abrir, acha: id => lista.find(x => slug(x.nome) === id)?.nome };
  }
  return { buscador, secoes, criaveis, comEmblema, compsQueUsam, tierPorCampeao };
};
