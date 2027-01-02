// Janela principal do app, e também as páginas a mais do site (WEB): Achar comp, Montar itens, Minhas comps, Diário e a busca geral.
// As páginas do guia são as mesmas do site (site/site.js); aqui ficam o menu, a busca, o controle do overlay,
// as comps salvas e o diário. O diário só guarda o que a pessoa digita, no aparelho dela. Nada vem da partida nem da Riot.
window.AppGuia = ({ T, Nucleo, el, band, claro, cor, slug, limpo, guardar, ler, retrato, rosto, pintura, artes, luzes, palco3d, vazio, dia, opcoes, desenhar }) => {
  const $ = i => document.getElementById(i), J = window.janela, WEB = !$('doca'), { selo, icone, tabuleiro, niveis, plano, nomeItem, nomeTrait, nomeAug, icTrait, iconeAug, FASES, AVISO } = Nucleo;
  const MODOS = { painel: ['Painel', 'O guia inteiro da comp, ao lado do jogo.'], faixa: ['Faixa', 'Campeões com os itens embaixo, em uma tira pequena.'], pilula: ['Pílula', 'Só o nome da comp, quase sem ocupar a tela.'], ampliado: ['Ampliado', 'Lista, tabuleiro e itens lado a lado.'] };
  const DESENHO = {
    pecas: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.500 13v7M13 16.500h7', achar: 'M10 3a7 7 0 110 14 7 7 0 010-14zM15.500 15.500L21 21M7 10h6M10 7v6', inicio: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', jogo: 'M3 5h18v12H3zM8 21h8M12 17v4M10 8l5 3-5 3z', comps: 'M12 2l5 3v6l-5 3-5-3V5zM6 13l5 3v5l-5 1-4-3v-4zM18 13l4 2v4l-4 3-5-1v-5z', tiers: 'M4 20h16M4 15h12M4 10h8M4 5h5',
    campeoes: 'M12 3a5 5 0 110 10 5 5 0 010-10zM3 21c1-5 5-6 9-6s8 1 9 6', itens: 'M14 3h7v7L10 21l-7-7zM8 11l5 5', traits: 'M12 2l9 5v10l-9 5-9-5V7zM12 7l5 3v5l-5 3-5-3v-5z', aprimoramentos: 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
    montador: 'M3 21l4-1L20 7l-3-3L4 17zM14 7l3 3', minhas: 'M6 3h12v18l-6-5-6 5z', diario: 'M5 3h14v18H5zM9 3v18M12 8h4M12 12h4', novidades: 'M4 10v4h4l8 5V5L8 10zM19 9v6', ajustes: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6' };
  const MENU = [['Jogar', ['inicio', 'achar', 'pecas', 'jogo']], ['Guia', ['comps', 'tiers', 'campeoes', 'itens', 'traits', 'aprimoramentos']], ['Seu espaço', ['montador', 'minhas', 'diario']], ['App', ['novidades', 'ajustes']]];
  const nomes = { achar: 'Achar comp', pecas: 'Montar itens', minhas: 'Minhas comps', diario: 'Diário', ...(WEB ? {} : { jogo: 'No jogo', novidades: 'Novidades', ajustes: 'Ajustes' }) }, NOME = { inicio: 'Início', comps: 'Comps', tiers: 'Tiers', campeoes: 'Campeões', itens: 'Itens & Emblemas', traits: 'Traits', aprimoramentos: 'Aprimoramentos', montador: 'Planejador', ...nomes };
  const desenho = k => { const s = el('span', { class: 'dz', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${DESENHO[k]}"/></svg>`; return s; };
  const comp = id => T.comps.find(c => c.id === id), btn = (t, f, cls = 'acao', p = {}) => el('button', { class: cls, onclick: f, ...p }, t);
  let S = { visivel: false, modo: 'painel', travado: false, versao: '', revisao: 0, abrirJunto: false, comWindows: false, atalhosFora: [], ...(J?.estadoApp || {}) }, nv = 0, tempo = 0;
  let favoritas = ler('favoritas', []).filter(comp), times = ler('times', []), jogos = ler('diario', []), tirado = null;
  const ativa = () => comp(S.comp);
  function avisar(t) { const a = $('avisos'); a.textContent = t; a.hidden = false; clearTimeout(tempo); tempo = setTimeout(() => { a.hidden = true; }, 4200); }
  const usar = (c, mostrar = true) => { pecas1.seguir(c.id); J?.escolher(c.id, mostrar); S.comp = c.id; doca(); avisar(mostrar ? `${c.nome} está no overlay.` : `${c.nome} escolhida.`); };
  const favoritar = c => { favoritas = favoritas.includes(c.id) ? favoritas.filter(x => x !== c.id) : [c.id, ...favoritas]; guardar('favoritas', favoritas); };
  // o essencial da comp em uma olhada: nível, aprimoramentos e peças especiais. É fixo por comp.
  const subir = c => el('ol', { class: 'subir', 'aria-label': 'Quando subir de nível' }, Object.entries(c.niveis).map(([n, q]) => el('li', {}, el('b', {}, 'Nv ' + n), q)));
  const melhores = (c, n) => Object.values(c.aprimoramentos || {}).flat().sort((a, b) => ordem(Nucleo.letraAug.get(a)) - ordem(Nucleo.letraAug.get(b))).slice(0, n), ordem = l => 'SABCD'.indexOf(l || 'D');
  const aug = k => el('span', { class: 'comselo', title: `${nomeAug(k)}: ${Nucleo.textoAug(k)}` }, el('img', { src: iconeAug(k), alt: nomeAug(k) }), selo(Nucleo.letraAug.get(k)));
  const pecas = (c, n = 3) => Object.entries(c.especiais || {}).filter(([, g]) => g.artefatos?.length).sort(([a], [b]) => (b === c.carregador) - (a === c.carregador)).slice(0, n).map(([q, g]) => el('div', { class: 'quemusa' }, rosto(q), el('span', {}, g.artefatos.slice(0, 4).map(Nucleo.comSelo))));
  const emblemas = c => (c.emblemas || []).slice(0, 4).map(e => Nucleo.comSelo(e.nome));
  const marcar = c => { pecas1.seguir(c.id); return band(el('div', { class: 'p-marcar' }, el('div', {}, el('h2', {}, 'O que você tem'), pecas1.barra(false), el('a', { href: '#pecas' }, 'Emblema ou item pronto'), el('h2', { class: 'pa-tit' }, 'Seus aprimoramentos'), pecas1.escolhidos(c)), el('div', {}, el('h2', {}, 'O que fazer com isso'), pecas1.agora(c)))); };
  const resumo = c => [marcar(c), claro(el('div', { class: 'resumo' }, el('div', {}, el('h2', {}, 'Quando upar'), subir(c)), el('div', {}, el('h2', {}, 'Melhores aprimoramentos'), el('div', { class: 'augs1' }, melhores(c, 8).map(aug))), el('div', {}, el('h2', {}, 'Artefatos'), ...(pecas(c).length ? pecas(c) : [vazio('A fonte não indica artefato para esta comp.')])), ...(emblemas(c).length ? [el('div', {}, el('h2', {}, 'Emblemas'), el('div', { class: 'augs1' }, emblemas(c)))] : [])))];

  // achar comp: consulta do guia a partir do que a pessoa escolhe. A resposta é a mesma antes ou durante a partida e não usa nada do jogo.
  const unir = l => [...new Set(l)], TIPOS = {
    aug: ['Aprimoramento', c => unir([...Object.values(c.aprimoramentos || {}).flat(), ...(c.condicao?.aprimoramento ? [c.condicao.aprimoramento] : [])]), nomeAug, k => el('img', { src: iconeAug(k), alt: '' }), k => Nucleo.letraAug.get(k)],
    artefato: ['Artefato', c => unir(Object.values(c.especiais || {}).flatMap(g => g.artefatos || [])), nomeItem, icone, k => Nucleo.letras.get(k)],
    emblema: ['Emblema', c => unir((c.emblemas || []).map(e => e.nome)), nomeItem, icone, k => Nucleo.letras.get(k)],
    item: ['Item', c => unir(Object.values(c.itens).flat()), nomeItem, icone, k => Nucleo.letras.get(k)],
    campeao: ['Campeão', c => unir(c.fases.final.map(u => u.nome)), n => n, retrato, () => ''] };
  let tipo = 'aug', escolhas = [];
  function achar() {
    const q1 = el('input', { type: 'search', id: 'qachar', 'aria-label': 'Buscar pelo nome' }), grade = el('div', { class: 'opcoes' }), marcas = el('div', { class: 'marcas' }), saida = el('div', { class: 'achadas' }), conta = el('p', { class: 'nota', role: 'status' });
    const abas = el('div', { class: 'chips', role: 'group', 'aria-label': 'Procurar por' }, Object.entries(TIPOS).map(([k, t]) => el('button', { class: 'tab', 'data-k': k, onclick: () => { tipo = k; q1.value = ''; opcoes1(); } }, t[0])));
    const tem = (t, v) => escolhas.some(e => e[0] === t && e[1] === v), troca = (t, v) => { escolhas = tem(t, v) ? escolhas.filter(e => e[0] !== t || e[1] !== v) : [...escolhas, [t, v]].slice(-4); pinta(); };
    function opcoes1() {
      const [n, de, nome, img, letra] = TIPOS[tipo]; q1.placeholder = 'Buscar ' + n.toLowerCase(); abas.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tipo));
      grade.replaceChildren(...unir(T.comps.flatMap(de)).sort((a, b) => ordem(letra(a)) - ordem(letra(b)) || nome(a).localeCompare(nome(b))).map(v => el('button', { 'data-v': v, 'data-n': limpo(nome(v)), 'aria-pressed': tem(tipo, v), title: tipo === 'aug' ? Nucleo.textoAug(v) : nome(v), onclick: () => troca(tipo, v) }, el('span', { class: 'comselo' }, img(v) || '', letra(v) ? selo(letra(v)) : null), el('b', {}, nome(v))))); filtra();
    }
    const filtra = () => { const ef = tipo === 'aug' && q1.value.trim() ? new Set(Nucleo.buscarAug(q1.value).filter(x => x[1] !== 'nivel').map(x => x[0])) : null; grade.querySelectorAll('button').forEach(b => { b.hidden = !b.dataset.n.includes(limpo(q1.value)) && !(ef && ef.has(b.dataset.v)); }); };
    function pinta() {
      grade.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', tem(tipo, b.dataset.v)));
      marcas.replaceChildren(...escolhas.map(([t, v]) => el('button', { class: 'marca1', title: 'Tirar', onclick: () => troca(t, v) }, TIPOS[t][3](v), TIPOS[t][2](v), ' ×')), ...(escolhas.length ? [btn('Limpar', () => { escolhas = []; pinta(); }, 'tab')] : []));
      const casa = c => escolhas.filter(([t, v]) => TIPOS[t][1](c).includes(v)), l = escolhas.length ? T.comps.map(c => [c, casa(c)]).filter(([, m]) => m.length).sort(([a, m], [b, n]) => n.length - m.length || ordem(a.tier) - ordem(b.tier)) : [];
      const todas = l.filter(([, m]) => m.length === escolhas.length).length;
      conta.textContent = !escolhas.length ? 'Escolha um ou mais na lista e veja as comps que aproveitam.' : escolhas.length === 1 ? l.length === 1 ? '1 comp aproveita.' : `${l.length} comps aproveitam, da mais forte para a mais fraca.` : todas ? `${todas} ${todas === 1 ? 'comp aproveita' : 'comps aproveitam'} tudo. Abaixo, as que aproveitam uma parte.` : 'Nenhuma comp aproveita tudo. Estas aproveitam uma parte.';
      saida.replaceChildren(...l.slice(0, 12).map(([c, m]) => el('article', { class: 'achada', style: `--s:${artes(c)};--c:${cor(c.carregador)}` }, el('a', { class: 'a-topo', href: '#comps-' + c.id }, selo(c.tier), el('b', {}, c.nome), el('small', {}, c.condicao?.aprimoramento ? `Só com ${nomeAug(c.condicao.aprimoramento)}` : c.estilo)),
        el('p', { class: 'porque' }, m.map(([t, v]) => el('span', {}, TIPOS[t][3](v), TIPOS[t][2](v)))), el('h3', {}, 'Quando upar'), subir(c), ...(pecas(c, 2).length ? [el('h3', {}, 'Artefatos'), ...pecas(c, 2)] : []), el('h3', {}, 'Outros aprimoramentos bons'), el('div', { class: 'augs1' }, melhores(c, 12).filter(k => !tem('aug', k)).slice(0, 6).map(aug)),
        el('div', { class: 'botoes' }, WEB ? null : btn('Usar no overlay', () => usar(c), 'marcar'), el('a', { class: 'acao', href: '#comps-' + c.id }, 'Abrir')))));
    }
    q1.addEventListener('input', filtra); opcoes1(); pinta();
    return [band(el('h1', {}, 'Achar comp'), el('p', { class: 'nota' }, 'Parta de um aprimoramento, artefato, emblema, item ou campeão.'), el('div', { class: 'filtros' }, abas, q1), grade), claro(marcas, conta, saida)];
  }
  const pecas1 = window.PecasApp({ T, Nucleo, el, band, claro, cor, limpo, rosto, retrato, opcoes, vazio, btn, usar: WEB ? null : usar });
  if (S.comp) pecas1.seguir(S.comp);
  const plano1 = window.FaixaApp?.({ el });
  const estrela = c => { const b = btn('', () => { favoritar(c); pinta(); }), pinta = () => { const s = favoritas.includes(c.id); b.textContent = s ? 'Salva em Minhas comps' : 'Salvar comp'; b.setAttribute('aria-pressed', s); }; pinta(); return b; };
  const botoes = c => [...(WEB ? [] : [btn('Usar no overlay', () => usar(c))]), estrela(c), pecas1.novaTopo()];

  // painel da direita: o overlay na mão, em qualquer página
  const miniatura = m => el('span', { class: 'mini-tela m-' + m, 'aria-hidden': 'true' }, el('i'));
  const modos = () => el('div', { class: 'modos', role: 'group', 'aria-label': 'Formato do overlay' }, Object.entries(MODOS).map(([k, [n, d]]) => el('button', { title: d, 'aria-pressed': S.modo === k, onclick: () => J?.modo(k) }, miniatura(k), n)));
  const liga = () => btn(S.visivel ? 'Esconder overlay' : 'Abrir overlay', () => J?.mostrar(!S.visivel), S.visivel ? 'acao' : 'marcar', { class: (S.visivel ? 'acao' : 'marcar') + ' largo' });
  function doca() {
    const c = Nucleo.minha(ativa());
    $('doca').replaceChildren(el('div', { class: 'd-topo' }, el('b', {}, 'Overlay'), el('span', { class: 'luz' + (S.visivel ? ' on' : '') }, S.visivel ? 'Na tela' : 'Escondido')),
      ...(c ? [el('a', { class: 'd-comp', href: '#comps-' + c.id, style: `--s:${artes(c)};--c:${cor(c.carregador)}` }, selo(c.tier), el('b', {}, c.nome), el('small', {}, c.guia ? 'Alterada por você no overlay' : c.estilo))] : [el('div', { class: 'd-vazio' }, el('p', {}, 'Escolha uma comp para levar ao jogo.'), el('a', { class: 'acao', href: '#comps' }, 'Ver as comps'))]),
      liga(), modos(),
      ...(c ? [...Nucleo.mapa(c, nv, n => { nv = n; doca(); }), ...(Nucleo.liberar(c).length ? [el('h3', {}, 'Campeões para liberar'), Nucleo.quemLiberar(c)] : []),
        el('h3', {}, 'O que você tem'), pecas1.barra(), el('h3', {}, 'Seus aprimoramentos'), pecas1.escolhidos(c), pecas1.agora(c, true), el('h3', {}, 'Quando upar'), subir(c), el('h3', {}, 'Melhores aprimoramentos'), el('div', { class: 'augs1' }, melhores(c, 6).map(aug)), ...(pecas(c).length ? [el('h3', {}, 'Artefatos'), ...pecas(c)] : []),
        btn('Copiar para o TFT', async () => avisar(await J?.copiar(c.codigo) ? 'Código copiado. Cole no Planejador de Equipe do TFT.' : 'Não consegui copiar o código.'), 'acao', { class: 'acao largo', title: 'No TFT, cole no Planejador de Equipe e ele marca a loja' })] : []));
  }
  function situacao() {
    $('situacao').replaceChildren(el('div', {}, el('i', { class: S.erro ? 'ruim' : '' }), S.erro ? 'Sem internet, usando o que já tem' : `Patch ${T.patch}, ${dia(T.atualizado)}`), el('div', {}, `Versão ${S.versao || 'de teste'}${S.telas ? '.' + S.telas : ''}`), ...(S.telasProntas ? [btn('Atualizar agora', () => J.aplicar(), 'marcar', { title: 'Ou deixe: ele entra sozinho quando o overlay estiver escondido' })] : []), ...(S.nova ? [btn('Baixar ' + S.nova, () => J.baixar(), 'marcar')] : []));
  }
  // no site, o guia fica na fileira de baixo e o espaço da pessoa ao lado da busca
  const WEB1 = ['comps', 'pecas', 'achar', 'tiers', 'aprimoramentos', 'campeoes', 'itens', 'traits', 'montador', 'ideia'], WEB2 = ['minhas', 'diario', 'baixar'];
  const navWeb = (pag, PAG, menuComps) => { for (const [id, l] of [['nav', WEB1], ['atalhos', WEB2]]) $(id).replaceChildren(...l.filter(k => PAG[k]).map(k => el('a', { href: '#' + k, ...(k === 'comps' ? menuComps(pag) : {}), ...(k === pag ? { 'aria-current': 'page' } : {}) }, PAG[k]))); };
  const nav = WEB ? navWeb : (pag, _p, menuComps) => { $('nav').replaceChildren(...MENU.map(([g, l]) => el('div', { class: 'grupo' }, el('h2', {}, g), l.map(k => el('a', { href: '#' + k, ...(k === 'comps' ? menuComps(pag) : {}), ...(k === pag ? { 'aria-current': 'page' } : {}) }, desenho(k), NOME[k]))))); doca(); };

  // início
  const peca = c => el('a', { class: 'vinil', href: '#comps-' + c.id, style: `--s:${artes(c)};--c:${cor(c.carregador)}` }, selo(c.tier), el('b', {}, c.nome), el('small', {}, c.estilo));
  const prateleira = (t, l, mais) => el('section', { class: 'prateleira' }, el('div', { class: 'cabo' }, el('h2', {}, t), mais), el('div', { class: 'vinis' }, l.map(peca)));
  function inicio() {
    const p = palco3d(), doPalco = () => comp(p.cena.querySelector('.qual').getAttribute('href').replace('#comps-', '')), topo = T.comps.filter(c => 'SA'.includes(c.tier || '-') && !c.condicao).slice(0, 8), minhas = favoritas.map(comp);
    return [el('section', { class: 'capa' }, p.fundo, el('div', { class: 'capa2' }, el('div', { class: 'fala' }, el('p', { class: 'patch' }, `Set ${T.set}, patch ${T.patch}`), el('h1', {}, T.nomeSet), el('p', {}, 'Escolha a comp no palco, leve para o overlay e entre na partida.'), el('div', { class: 'botoes' }, btn('Usar esta no overlay', () => usar(doPalco()), 'marcar'), el('a', { class: 'acao', href: '#achar' }, 'Achar comp por aprimoramento'))), p.cena), p.fila),
      band(...(minhas.length ? [prateleira('Suas comps salvas', minhas.slice(0, 6), el('a', { href: '#minhas' }, 'Ver todas'))] : []), prateleira('As mais fortes do patch', topo, el('a', { href: '#tiers' }, 'Todos os tiers'))),
      claro(el('div', { class: 'meio' }, el('div', {}, el('h2', {}, 'Seu diário'), ...(jogos.length ? [fila(), numeros(), el('a', { class: 'acao', href: '#diario' }, 'Anotar partida')] : [el('p', {}, 'Anote a comp e a colocação depois de cada partida e veja o que funciona para você.'), el('a', { class: 'acao', href: '#diario' }, 'Anotar a primeira')])),
        el('div', {}, el('h2', {}, 'O que mudou no guia'), novas(3), el('a', { href: '#novidades' }, 'Ver tudo'))))];
  }

  // no jogo
  function jogo() {
    const c = ativa(), sel = opcoes('ativa', 'Comp no overlay', [['', 'Escolha a comp'], ...T.comps.map(x => [x.id, `${x.tier || ''} ${x.nome}`.trim()])]); sel.value = c?.id || ''; sel.addEventListener('change', () => { const x = comp(sel.value); if (x) { usar(x, false); desenhar(); } });
    const tecla = (k, t) => el('li', {}, el('span', {}, el('kbd', {}, 'Ctrl'), el('kbd', {}, 'Shift'), el('kbd', {}, k)), t, S.atalhosFora.includes(k) ? el('em', {}, 'outro programa já usa') : null);
    return [band(el('h1', {}, 'No jogo'), el('div', { class: 'filtros', style: 'margin-top:18px' }, sel, liga(), btn('Ajustar molduras da loja', () => J?.ajustar(true))),
        el('div', { class: 'formatos' }, Object.entries(MODOS).map(([k, [n, d]]) => el('button', { 'aria-pressed': S.modo === k, onclick: () => { J?.modo(k); J?.mostrar(true); } }, miniatura(k), el('b', {}, n), el('span', {}, d))))),
      band(el('div', { id: 'plano-faixa' }, plano1())),
      ...(c ? [claro(el('div', { class: 'meio' }, el('div', {}, el('h2', {}, 'Quando subir de nível'), niveis(c), el('h2', { style: 'margin-top:30px' }, 'Posicionamento final'), el('p', {}, c.posicionamento)), el('div', {}, el('h2', {}, 'Roteiro de ' + c.nome), plano(c))))] : []),
      band(el('div', { class: 'meio' }, el('div', {}, el('h2', {}, 'Atalhos durante a partida'), el('ul', { class: 'teclas' }, tecla('O', 'Mostrar ou esconder'), tecla('E', 'Ampliar ou reduzir'), tecla('M', 'Recolher em pílula'), tecla('L', 'Deixar o clique passar para o jogo'))),
        el('div', {}, el('h2', {}, 'Antes de entrar'), el('ol', { class: 'plano' }, ['No TFT, use o modo de tela Janela sem bordas.', 'Escolha a comp e abra o overlay.', 'Clique em Copiar para o TFT e cole no Planejador de Equipe. Com os lembretes ligados, o TFT marca a loja.'].map(t => el('li', {}, t))))))];
  }

  // minhas comps
  const salvarTime = (t, link) => { if (!t.length) return; const q = [...t].sort((a, b) => b.itens.length - a.itens.length || b.estrelas - a.estrelas)[0].nome; times = [{ nome: 'Time com ' + q, rosto: q, link, quem: t.map(u => u.nome) }, ...times.filter(x => x.link !== link)]; guardar('times', times); avisar('Time salvo em Minhas comps.'); };
  function minhas() {
    const l = favoritas.map(comp), grava = () => { guardar('times', times); desenhar(); };
    return [band(el('h1', { style: 'margin-bottom:22px' }, 'Minhas comps'), l.length ? el('div', { class: 'vinis' }, l.map(c => el('div', { class: 'com-acao' }, peca(c), el('div', { class: 'botoes' }, WEB ? null : btn('Usar', () => usar(c)), btn('Tirar', () => { favoritar(c); desenhar(); }))))) : el('p', {}, 'Nenhuma comp salva. Abra uma em ', el('a', { href: '#comps' }, 'Comps'), ' e clique em Salvar comp.')),
      claro(el('h2', {}, 'Times que você montou'), times.length ? el('div', { class: 'meus' }, times.map((t, i) => { const n = el('input', { value: t.nome, maxlength: 40, 'aria-label': 'Nome do time' }); n.addEventListener('change', () => { t.nome = n.value.trim() || t.nome; guardar('times', times); });
        return el('div', { class: 'ficha' }, n, el('div', { class: 'rostos' }, t.quem.filter(q => Nucleo.porNome.has(q)).map(rosto)), el('div', { class: 'botoes' }, el('a', { class: 'acao', href: '#montador-' + t.link }, 'Abrir'), btn('Excluir', () => { times.splice(i, 1); grava(); }))); })) : el('p', {}, 'Monte um time no ', el('a', { href: '#montador' }, 'Planejador'), ' e clique em Salvar.'))];
  }

  // diário: anotações da própria pessoa
  const quad = j => el('span', { class: 'lugar l' + (j.lugar < 2 ? 1 : j.lugar < 5 ? 4 : 8), title: `${comp(j.comp)?.nome || 'Outra comp'}, ${j.lugar}º` }, j.lugar), fila = () => el('div', { class: 'lugares', 'aria-label': 'Últimas 20 partidas' }, jogos.slice(0, 20).map(quad));
  const numeros = () => { const n = jogos.length, v = (x, t) => el('div', {}, el('b', {}, x), t); return el('div', { class: 'numeros' }, v(n, n === 1 ? 'partida' : 'partidas'), v((jogos.reduce((a, j) => a + j.lugar, 0) / n).toFixed(1).replace('.', ','), 'sua média'), v(jogos.filter(j => j.lugar < 5).length, 'no top 4'), v(jogos.filter(j => j.lugar === 1).length, jogos.filter(j => j.lugar === 1).length === 1 ? 'vitória' : 'vitórias')); };
  function diario() {
    const sel = opcoes('dcomp', 'Comp que você jogou', [['', 'Outra comp'], ...T.comps.map(c => [c.id, c.nome])]), nota = el('input', { id: 'dnota', placeholder: 'Anotação, se quiser', 'aria-label': 'Anotação', maxlength: 140 }); sel.value = S.comp && comp(S.comp) ? S.comp : '';
    const grava = () => { guardar('diario', jogos); desenhar(); }, hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
    const por = [1, 2, 3, 4, 5, 6, 7, 8].map(k => jogos.filter(j => j.lugar === k).length), maior = Math.max(...por, 1), usadas = [...new Set(jogos.map(j => j.comp))].map(id => [id, jogos.filter(j => j.comp === id)]).sort((a, b) => b[1].length - a[1].length).slice(0, 6);
    return [band(el('h1', {}, 'Diário de partidas'), el('p', { class: 'nota' }, `Você anota, e fica só neste ${WEB ? 'navegador. Se limpar os dados dele, as anotações somem' : 'computador'}.`), el('div', { class: 'ficha anota' }, sel, nota, el('div', { class: 'botoes', role: 'group', 'aria-label': 'Em que lugar você ficou' }, el('span', {}, 'Fiquei em'), [1, 2, 3, 4, 5, 6, 7, 8].map(k => btn(k + 'º', () => { jogos.unshift({ comp: sel.value, lugar: k, nota: nota.value.trim(), dia: hoje() }); tirado = null; grava(); avisar('Partida anotada.'); }))))),
      ...(jogos.length ? [claro(el('div', { class: 'meio' }, el('div', {}, el('h2', {}, 'Últimas partidas'), fila(), numeros(), el('div', { class: 'colunas', role: 'img', 'aria-label': 'Partidas por colocação: ' + por.map((n, i) => `${i + 1}º, ${n}`).join('; ') }, por.map((n, i) => el('div', {}, el('b', {}, n || ''), el('i', { class: 'l' + (i < 1 ? 1 : i < 4 ? 4 : 8), style: `height:${n / maior * 110}px` }), (i + 1) + 'º')))),
        el('div', {}, el('h2', {}, 'Comps que você mais joga'), el('div', { class: 'usadas' }, usadas.map(([id, l]) => el('div', {}, comp(id) ? rosto(comp(id).carregador) : el('span', { class: 'semrosto' }), el('b', {}, comp(id)?.nome || 'Outra comp'), el('span', { class: 'lugares' }, l.slice(0, 8).map(quad)))))))),
        band(el('h2', {}, 'Anotações'), el('ul', { class: 'linhas-d' }, jogos.slice(0, 100).map((j, i) => el('li', {}, quad(j), el('b', {}, comp(j.comp)?.nome || 'Outra comp'), el('span', {}, j.nota), el('time', {}, dia(j.dia)), btn('Excluir', () => { tirado = [i, jogos.splice(i, 1)[0]]; grava(); }, 'tab')))))] : []),
      ...(tirado ? [band(el('p', { class: 'desfaz' }, 'Partida excluída. ', btn('Desfazer', () => { jogos.splice(tirado[0], 0, tirado[1]); tirado = null; grava(); })))] : [])];
  }

  const novas = n => el('ul', { class: 'novas' }, T.novidades.slice(0, n).map(x => el('li', {}, el('b', {}, `${dia(x.data)}, patch ${x.patch}`), el('span', {}, x.texto))));
  const novidades = () => [band(el('h1', {}, 'Novidades do guia'), el('p', { class: 'nota' }, `Dados do patch ${T.patch}, de ${dia(T.atualizado)}.`), novas())];
  function ajustes() {
    const chave = (k, t, d) => { const i = el('input', { type: 'checkbox', id: 'a-' + k, ...(S[k] ? { checked: '' } : {}) }); i.addEventListener('change', () => { S[k] = i.checked; J?.preferir(k, i.checked); }); return el('label', { class: 'chave' }, i, el('span', {}, el('b', {}, t), d)); };
    // vem desligado: a Riot ainda não respondeu se pode, então quem decide ligar é a pessoa
    const marcaFeito = () => { const ler = () => { try { return JSON.parse(localStorage.getItem('o-faixa')) || {}; } catch { return {}; } }, i = el('input', { type: 'checkbox', id: 'a-feito', ...(ler().feito === true ? { checked: '' } : {}) }); i.addEventListener('change', () => { try { localStorage.setItem('o-faixa', JSON.stringify({ ...ler(), feito: i.checked })); } catch {} });
      return el('label', { class: 'chave' }, i, el('span', {}, el('b', {}, 'Mostrar itens feitos na faixa'), 'O item que você marcou como feito no app aparece com ✓ embaixo do campeão. A Riot ainda não confirmou se isso pode no overlay.')); };
    return [band(el('h1', { style: 'margin-bottom:22px' }, 'Ajustes'), el('div', { class: 'meio' },
      el('div', {}, el('h2', {}, 'Ao abrir'), chave('abrirJunto', 'Abrir o overlay junto', 'O overlay aparece assim que o app abre.'), chave('comWindows', 'Iniciar com o Windows', 'O app abre quando você liga o computador.'), ...('icone' in S ? [chave('icone', 'Deixar um ícone ao esconder o overlay', 'Clique nele para o overlay voltar. Arraste para mudar de lugar.')] : []), marcaFeito()),
      el('div', {}, el('h2', {}, 'Atualizações'), el('p', {}, `Patch ${T.patch}, de ${dia(T.atualizado)}. O app procura novidades ao abrir e de hora em hora, e se atualiza sozinho quando o overlay está escondido e você não está mexendo nele. Não precisa reinstalar.`), btn('Procurar agora', async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Procurando'; const r = await J?.conferir(); b.disabled = false; b.textContent = 'Procurar agora'; avisar(r === 'novo' ? 'App atualizado.' : r === 'igual' ? 'Você já tem a versão mais nova.' : 'Não consegui acessar a internet. O guia continua funcionando com os dados atuais.'); }),
        el('h2', { style: 'margin-top:30px' }, 'Overlay'), el('p', {}, 'Se ele sumiu para fora da tela, traga de volta para o canto.'), btn('Trazer para a tela', () => J?.recentrar())))),
      claro(el('h2', {}, 'Sobre'), el('p', {}, 'O Guia TFT não lê a memória do jogo, não joga por você e não rastreia adversários.'), el('p', { class: 'nota' }, AVISO), el('div', { class: 'vizinhas' }, [['termos', 'Termos de uso'], ['privacidade', 'Privacidade'], ['about', 'About (English)']].map(([k, n]) => el('a', { href: '#' + k }, n))))];
  }

  // busca em todo o guia
  const TUDO = [...T.comps.map(c => [c.nome, 'Comp', '#comps-' + c.id, () => retrato(c.carregador)]), ...T.campeoes.map(c => [c.nome, 'Campeão', '#campeoes-' + slug(c.nome), () => retrato(c.nome)]), ...T.itens.map(i => [nomeItem(i.nome), 'Item', '#itens-' + slug(i.nome), () => icone(i.nome)]),
    ...(window.TFT_ESPECIAIS?.suporte || []).filter(n => window.TFT_ICONES?.itens[n]).map(n => [nomeItem(n), 'Item de suporte', '#itens-' + slug(n), () => icone(n)]),
    ...['artefatos', 'radiantes', 'emblemas'].flatMap(g => Object.values(T.tiers?.itens[g] || {}).flat().map(n => [nomeItem(n), { artefatos: 'Artefato', radiantes: 'Radiante', emblemas: 'Emblema' }[g], '#itens-' + slug(n), () => icone(n)])),
    ...[...new Set(T.campeoes.flatMap(c => c.traits))].map(t => [nomeTrait(t), 'Trait', '#traits', () => icTrait(t), 't-' + slug(t)]), ...[...Nucleo.nivelAug.keys()].map(k => [nomeAug(k), 'Aprimoramento', '#aprimoramentos', () => el('img', { src: iconeAug(k), alt: '' }), 'qaug'])].map(x => ({ nome: x[0], tipo: x[1], href: x[2], img: x[3], alvo: x[4], chave: limpo(x[0]) }));
  const q = $('tudo'), achados = $('achados'); let marcado = 0, lista = [];
  const fechar = () => { achados.hidden = true; q.setAttribute('aria-expanded', false); q.removeAttribute('aria-activedescendant'); };
  function ir(r) {
    fechar(); q.value = ''; q.blur(); const ja = location.hash === r.href; if (ja) desenhar(); else location.hash = r.href;
    if (r.alvo) setTimeout(() => { const a = $(r.alvo); if (!a) return; if (a.tagName === 'INPUT') { a.value = r.busca || r.nome; a.dispatchEvent(new Event('input')); if (!r.busca) document.querySelector('.degrau-item:not([hidden])')?.click(); } else { a.scrollIntoView({ block: 'center' }); a.classList.add('achou'); } }, 60);
  }
  function procurar() {
    const t = limpo(q.value).trim(); if (!t) return fechar();
    lista = TUDO.filter(x => x.chave.includes(t)).sort((a, b) => b.chave.startsWith(t) - a.chave.startsWith(t)).slice(0, 9);
    const ef = t.length > 2 ? Nucleo.buscarAug(q.value).filter(x => x[1] === 'efeito').length : 0; if (ef) lista = [...lista.slice(0, 8), { nome: `${ef} ${ef === 1 ? 'aprimoramento fala' : 'aprimoramentos falam'} de "${q.value.trim()}"`, tipo: 'Ver pelo efeito', href: '#aprimoramentos', img: () => null, alvo: 'qaug', busca: q.value.trim() }];
    marcado = Math.min(marcado, Math.max(0, lista.length - 1));
    achados.replaceChildren(...(lista.length ? lista.map((x, i) => el('button', { id: 'ac' + i, role: 'option', tabindex: -1, 'aria-selected': i === marcado, onmousedown: e => e.preventDefault(), onclick: () => ir(x) }, x.img() || el('span'), el('b', {}, x.nome), el('small', {}, x.tipo))) : [el('p', {}, 'Nada com esse nome no guia.')]));
    achados.hidden = false; q.setAttribute('aria-expanded', true); q.setAttribute('aria-activedescendant', 'ac' + marcado);
  }
  q.addEventListener('input', () => { marcado = 0; procurar(); }); q.addEventListener('focus', procurar); q.addEventListener('blur', fechar);
  q.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcado = (marcado + (e.key === 'ArrowDown' ? 1 : -1) + lista.length) % (lista.length || 1); procurar(); } else if (e.key === 'Enter' && !achados.hidden && lista[marcado]) ir(lista[marcado]); else if (e.key === 'Escape') { q.value = ''; fechar(); q.blur(); } });
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); } });

  const paginas = { achar, pecas: pecas1.pagina, minhas, diario }, luzes1 = { pecas: '#d6421c #ffb52e #2f6bff', achar: '#1a6fe0 #b23cff #ffb52e', minhas: '#c81e5c #ffb07a #7a35ff', diario: '#1a5fe0 #19d3b0 #e89a2a' };
  if (WEB) return { web: true, nomes, botoes, resumo, especiais: c => pecas1.especiaisJa(c), salvarTime, nav, paginas, luzes: luzes1 };
  const lado = v => { document.body.classList.toggle('semdoca', !v); $('lado').textContent = v ? 'Esconder painel' : 'Mostrar painel'; $('lado').setAttribute('aria-expanded', v); guardar('doca', v); };
  $('lado').onclick = () => lado(document.body.classList.contains('semdoca')); lado(ler('doca', true));
  // Atualização automática: as telas novas entram sozinhas, nunca com o overlay na tela nem no meio de um clique ou de um texto.
  const HORA = 36e5; let mexeu = 0, procurou = Date.now();
  ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(k => addEventListener(k, e => { if (k !== 'pointermove' || e.movementX || e.movementY) mexeu = Date.now(); }, { passive: true, capture: true }));
  const livre = () => !S.visivel && (mexeu ? Date.now() - mexeu > 6e4 : true) && ![...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea')].some(i => i.value && i.value !== i.defaultValue);
  const sozinho = () => {
    if (!livre()) return;
    if (S.telasProntas) { S.telasProntas = false; J.aplicar(); }
    else if (Date.now() - procurou > HORA) { procurou = Date.now(); J.conferir(); }
  };
  if (J?.aplicar) setInterval(sozinho, 5000);
  addEventListener('storage', e => { if (e.key === 'o-meus') doca(); });
  J?.aoEstadoApp(s => { const antes = S; S = { ...S, ...s }; try { localStorage.setItem('o-icone', String(S.icone !== false)); } catch {} if (S.comp && S.comp !== antes.comp) { pecas1.seguir(S.comp); if (location.hash === '#pecas') desenhar(); } doca(); situacao(); if (location.hash === '#jogo' && ['visivel', 'modo', 'comp'].some(k => antes[k] !== S[k])) desenhar(); });
  situacao();
  if (S.telas) { const vistas = ler('telas', 0); if (vistas && vistas < S.telas) avisar('App atualizado.'); guardar('telas', S.telas); }
  return { site: J?.site || '', nomes, botoes, resumo, especiais: c => pecas1.especiaisJa(c), salvarTime, nav, paginas: { ...paginas, inicio, jogo, novidades, ajustes }, luzes: { ...luzes1, jogo: '#0a8f8a #2fd06a #1a8fe0', novidades: '#6f35ff #ff8a2b #ff3fa4', ajustes: '#3a3f8a #00a9b8 #6a45e8' } };
};
