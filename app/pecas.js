// Montar itens: a pessoa marca à mão o que tem e vê como completar o carregador e o tanque principais.
// Fica na janela principal do app e no site (sem `usar`). Nada é lido da partida, e o overlay não muda com o que é marcado aqui.
window.PecasApp = ({ T, Nucleo, el, band, claro, cor, limpo, rosto, retrato, opcoes, vazio, btn, usar }) => {
  const { selo, icone, nomeItem, letras, tanque, normais, LETRAS } = Nucleo, COMP = T.componentes, receita = new Map([...T.itens.map(i => [i.nome, i.receita]), ...Object.entries(window.TFT_ESPECIAIS?.receitas || {}).filter(([n, r]) => n.endsWith(' Emblem') && r.length === 2)]), ordem = l => 'SABCD'.indexOf(l || 'D');
  const porLetra = g => LETRAS.flatMap(l => T.tiers?.itens[g]?.[l] || []), GRUPOS = { componentes: ['Componentes', COMP], artefatos: ['Artefatos', porLetra('artefatos')], radiantes: ['Radiantes', porLetra('radiantes')], emblemas: ['Emblemas', porLetra('emblemas')], suporte: ['Suporte', (window.TFT_ESPECIAIS?.suporte || []).filter(n => window.TFT_ICONES?.itens[n])], prontos: ['Itens prontos', porLetra('completos')] };
  const radiante = n => 'Radiant ' + n, temRadiante = new Set(GRUPOS.radiantes[1]), PAPEL = { carry: 'Carregador principal', tank: 'Tanque principal', apoio: 'Também leva item' };
  const raridade = Nucleo.nivelAug;
  // augs: até 3 aprimoramentos escolhidos. tenho: peças soltas. postos: itens que já estão em um campeão, cada um ocupando uma das 3 vagas. passado: para desfazer.
  // Fica guardado por 2 horas, para não perder a partida se a janela fechar. O overlay não lê isso.
  // veio: por aprimoramento, o que apareceu (op) e o que a pessoa pegou (peg, pelos ids das linhas).
  const dele1 = window.VeioAug({ T, Nucleo, grupos: GRUPOS, receita }), linhas = k => [...dele1(k).fixos.map((n, i) => ({ n, id: 'f' + i, fixo: true })), ...(veio[k]?.op || [])];
  let tenho = [], postos = [], augs = [], veio = {}, passado = [], veioAberto = '', aba = 'componentes', fixa = '', aberto = '', todos = false, repetido = '';
  try { const g = JSON.parse(localStorage.getItem('partida')); if (g && Date.now() - g.em < 72e5 && Array.isArray(g.tenho) && Array.isArray(g.postos)) { const vale = new Set([...Object.values(GRUPOS).flatMap(x => x[1]), ...receita.keys()]); tenho = g.tenho.filter(n => vale.has(n)); postos = g.postos.filter(p => vale.has(p?.n) && Nucleo.porNome.has(p.q)); augs = (Array.isArray(g.augs) ? g.augs : []).filter(k => raridade.has(k)).slice(0, 3); for (const k of augs) { const v = g.veio?.[k]; if (v && Array.isArray(v.op) && Array.isArray(v.peg)) veio[k] = { op: v.op.filter(o => vale.has(o?.n) && o.id), peg: v.peg }; }
    // Partidas guardadas antes de 'v': o item pronto que já está em um campeão saía marcado de novo entre as peças soltas.
    if (!g.v) tenho = tenho.filter((n, i) => COMP.includes(n) || !postos.some(p => p.n === n) && tenho.indexOf(n) === i);
    // Antes da versão 3, tirar um item montado deixava o item pronto entre as peças, mesmo com os componentes usados em outro.
    if (!(g.v > 2)) tenho = tenho.filter(n => !receita.get(n)?.length); } } catch {}
  const LADRAO = "Thief's Gloves", tam = n => n === LADRAO ? 3 : 1, chave = Nucleo.chave, onde = (p, c) => c ? p.por?.[chave(c)] ?? p.q : p.q, dele = (q, c) => postos.filter(p => onde(p, c) === q), ocupa = (q, c) => dele(q, c).reduce((t, p) => t + tam(p.n), 0), cabeEm = (q, n, c) => ocupa(q, c) + tam(n) <= 3;
  const genteDe = c => [...new Set([c.carregador, tanque(c), ...Object.keys(c.itens), ...c.fases.final.map(u => u.nome)])].filter(Boolean);
  // A pessoa trocou de comp sem começar outra partida: os itens vão junto. Cada item é um só, e guarda em quem fica em cada comp (`por`).
  // Quem também está na comp nova continua com o dele. O resto vai para quem melhor aproveita, marcado em `auto` até a pessoa confirmar ou mudar. '' é sem lugar bom.
  let cPag = null, cDoca = null;
  function ajeitar(c) {
    const k = c && chave(c), novos = k ? postos.filter(p => p.por?.[k] === undefined) : []; if (!novos.length) return false;
    const gente = genteDe(c), vai = new Map(), cheio = q => postos.reduce((t, p) => t + ((vai.get(p) ?? p.por?.[k]) === q ? tam(p.n) : 0), 0), cabe = (q, n) => cheio(q) + tam(n) <= 3, auto = new Set(), orfaos = [];
    for (const p of novos) gente.includes(p.q) && cabe(p.q, p.n) ? vai.set(p, p.q) : orfaos.push(p);
    const ordena = n => gente.map((q, i) => [q, ORDEM(nota(c, q, n).letra), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]), primeiro = new Map(orfaos.map(p => [p, ordena(p.n)[0]?.[1] ?? 9]));
    for (const p of orfaos.sort((a, b) => primeiro.get(a) - primeiro.get(b))) { const x = ordena(p.n).find(([q, o]) => o < 4 && cabe(q, p.n)); vai.set(p, x ? x[0] : ''); if (x) auto.add(p); }
    postos = postos.map(p => vai.has(p) ? { ...p, por: { ...p.por, [k]: vai.get(p) }, auto: { ...p.auto, ...(auto.has(p) ? { [k]: 1 } : {}) } } : p); return true;
  }
  // A pessoa disse em quem o item está. Vale também nas outras comps que têm esse campeão.
  const fixar = (p, q, c) => { if (!c) return { ...p, q }; const k = chave(c), por = { [k]: q }, auto = {}; for (const [o, v] of Object.entries(p.por || {})) { const x = o !== k && T.comps.find(y => y.id === o); if (x && !genteDe(x).includes(q)) { por[o] = v; if (p.auto?.[o]) auto[o] = 1; } } return { ...p, q, por, auto }; };
  const confirmar = c => fazer(() => { postos = postos.map(p => p.auto?.[chave(c)] ? fixar(p, onde(p, c), c) : p); });
  const guarda = () => { try { localStorage.setItem('partida', JSON.stringify({ v: 3, em: Date.now(), tenho, postos, augs, veio })); } catch {} };
  const base1 = n => n.startsWith('Radiant ') ? n.slice(8) : n, daPara = n => { const s = [...tenho]; return !!receita.get(n)?.length && receita.get(n).every(p => { const i = s.indexOf(p); if (i < 0) return false; s.splice(i, 1); return true; }); };
  const fazer = f => { passado.push([[...tenho], [...postos], [...augs], veio]); if (passado.length > 40) passado.shift(); repetido = ''; f(); mudou(); };
  // Montar gasta os dois componentes. Se o item já estava pronto entre as peças, só muda de lugar.
  const montarEm = (q, n, c) => { const pronto = tenho.includes(n); if (!cabeEm(q, n, c) || !pronto && !daPara(n)) return; fazer(() => { for (const p of pronto ? [n] : receita.get(n)) tenho.splice(tenho.indexOf(p), 1); postos.push(pronto ? { q, n, pronto } : { q, n }); }); };
  // Item montado volta como os dois componentes. O que já veio pronto (artefato, radiante ou item marcado pronto) volta como item.
  const volta = p => !p.pronto && receita.get(p.n)?.length ? receita.get(p.n) : [p.n];
  const passar = (p, q, c) => fazer(() => { postos = postos.map(x => x === p ? fixar(p, q, c) : x); }), soltar = p => fazer(() => { postos = postos.filter(x => x !== p); tenho.push(...volta(p)); });
  const desfazer = () => { const a = passado.pop(); if (a) { [tenho, postos, augs, veio] = a; mudou(); } }, nova = () => fazer(() => { tenho = []; postos = []; augs = []; veio = {}; });
  const botao = (q, n, c) => el('button', { class: 'p-montar', 'aria-label': `${tenho.includes(n) ? 'Colocar' : 'Montar'} ${nomeItem(n)} em ${q}`, onclick: e => { e.preventDefault(); e.stopPropagation(); montarEm(q, n, c); } }, tenho.includes(n) ? 'Colocar' : 'Montar');
  const controles = () => [passado.length ? btn('Desfazer', desfazer, 'tab') : null];
  // Grande de propósito. Um clique sem querer se resolve no Desfazer, que continua ao lado.
  const novaPartida = () => tenho.length || postos.length || augs.length ? btn([el('b', {}, 'Nova partida'), el('small', {}, 'Zera itens e aprimoramentos')], nova, 'acao p-nova') : null;
  // No topo da página da comp, ao lado de Salvar comp. Depois de zerar, o Desfazer fica no mesmo lugar.
  const novaTopo = () => vivo(el('div', { class: 'p-novatopo' }), () => [novaPartida() || (passado.length ? btn([el('b', {}, 'Desfazer'), el('small', {}, 'Volta como estava antes')], desfazer, 'acao p-nova') : null)]);

  // Monta os 3 espaços de um campeão com o que foi marcado. Primeiro entra o que já está pronto, depois o que dá para fazer, depois o que falta.
  function montar(c, quem, marcado) {
    const lista = normais(c, quem), esp = c.especiais?.[quem] || {}, sobra = [...marcado], tira = n => { const i = sobra.indexOf(n); if (i < 0) return false; sobra.splice(i, 1); return true; }, vagas = [], usados = [];
    const poe = (v, gasto) => { vagas.push(v); usados.push(...gasto); }, dentro = n => vagas.some(v => v.base === n), cabe = () => vagas.length + (ladrao ? 2 : 0) < 3, ladrao = dele(quem, c).some(p => p.n === LADRAO);
    for (const p of dele(quem, c)) vagas.push({ nome: p.n, base: base1(p.n), posto: p, estado: 'feito', ...(GRUPOS.artefatos[1].includes(p.n) ? { tipo: 'artefato' } : p.n.startsWith('Radiant ') ? { tipo: 'radiante' } : {}) });
    for (const a of esp.artefatos || []) if (cabe() && !vagas.some(v => v.tipo === 'artefato') && tira(a)) poe({ nome: a, tipo: 'artefato', estado: 'tem' }, [a]);
    for (const n of lista) if (cabe() && temRadiante.has(radiante(n)) && tira(radiante(n))) poe({ nome: radiante(n), base: n, tipo: 'radiante', estado: 'tem' }, [radiante(n)]);
    for (const n of lista) if (cabe() && !dentro(n) && tira(n)) poe({ nome: n, base: n, estado: 'tem' }, [n]);
    const partes = n => receita.get(n) || [], temAs = n => { const s = [...sobra]; return partes(n).every(p => { const i = s.indexOf(p); if (i < 0) return false; s.splice(i, 1); return true; }); };
    for (const n of lista) if (cabe() && !dentro(n) && temAs(n)) { partes(n).forEach(tira); poe({ nome: n, base: n, estado: 'faz' }, partes(n)); }
    // com uma parte só: o item ideal mais alto da lista que aproveita a peça. Uma alternativa vira só a reserva
    const meio = n => { const p = partes(n).find(x => sobra.includes(x)); return p && { nome: n, base: n, estado: 'falta', tem: p, falta: partes(n)[partes(n)[0] === p ? 1 : 0] }; }, ideais = c.itens[quem] || [];
    for (const n of lista) if (cabe() && ideais.includes(n) && !dentro(n)) { const v = meio(n); if (v) { tira(v.tem); poe(v, [v.tem]); } }
    const reserva = !cabe() || vagas.some(v => !['busca', 'feito'].includes(v.estado)) ? null : lista.filter(n => !dentro(n)).map(meio).find(Boolean); if (reserva) usados.push(reserva.tem);
    // o que ainda falta: primeiro os ideais que ficam depois do que já ocupa vaga. O que saiu volta a aparecer quando a peça dele é marcada
    const ficam = Nucleo.vagas(quem, ideais, vagas.map(v => v.nome)).filter(v => !v.feito).map(v => v.n);
    for (const n of [...ficam, ...lista]) if (cabe() && !dentro(n)) vagas.push({ nome: n, base: n, estado: 'busca' });
    const outras = ocupa(quem, c) > 2 ? [] : lista.filter(n => !dentro(n) && partes(n).some(p => marcado.includes(p))).slice(0, 3);
    return { c, quem, vagas, usados, outras, reserva, valor: vagas.reduce((t, v) => t + ({ feito: 4, tem: 4, faz: 3, falta: 1, busca: 0 })[v.estado] * (v.tipo ? 1.5 : 1) * (lista.indexOf(v.base) > 2 ? .7 : 1), reserva ? .5 : 0) };
  }
  const par = (c, m) => [['carry', c.carregador], ['tank', tanque(c)]].filter(([, q]) => q && normais(c, q).length).map(([papel, q]) => ({ papel, ...montar(c, q, m) }));
  const DIZ = { feito: () => 'Já no campeão', tem: () => 'Você já tem', faz: v => ['Dá para fazer: ', receita.get(v.nome).map(nomeItem).join(' + ')].join(''), falta: v => `Tem ${nomeItem(v.tem)}, falta ${nomeItem(v.falta)}`, busca: v => receita.get(v.nome).map(nomeItem).join(' + ') };
  // O próximo passo mais forte de cada campeão, em uma frase.
  const melhor = m => { if (ocupa(m.quem, m.c) > 2) return el('p', { class: 'p-melhor p-cheio' }, el('span', {}, el('small', {}, 'Vagas'), el('b', {}, 'Campeão completo'))); const v = m.vagas.find(x => x.estado === 'faz') || m.vagas.find(x => x.tipo && x.estado === 'tem') || m.vagas.find(x => x.estado === 'tem') || m.vagas.find(x => x.estado === 'falta') || m.reserva; return v && el('p', { class: 'p-melhor' }, icone(v.nome), el('span', {}, el('small', {}, 'Melhor opção'), el('b', {}, nomeItem(v.nome)), { faz: () => 'Faça com o que você tem', tem: () => v.tipo === 'artefato' ? `Complete com ${m.vagas.filter(x => x !== v).map(x => nomeItem(x.nome)).join(' e ')}` : 'Guarde neste campeão', falta: () => `Procure ${nomeItem(v.falta)}` }[v.estado]()), ['faz', 'tem'].includes(v.estado) ? botao(m.quem, v.nome, m.c) : null); };
  const vaga = (v, m) => el('li', { class: 'v-' + v.estado }, el('span', { class: 'comselo' }, icone(v.nome), selo(v.posto ? nota(m.c, m.quem, v.nome).letra : letras.get(v.nome))), el('div', {}, el('b', {}, nomeItem(v.nome)), el('small', {}, v.posto ? `Já no campeão. ${nota(m.c, m.quem, v.nome).letra ? 'Tier ' + nota(m.c, m.quem, v.nome).letra + ' em ' + m.quem + '. ' : ''}${nota(m.c, m.quem, v.nome).porque}` : (v.tipo === 'artefato' ? 'Artefato. ' : v.tipo === 'radiante' ? 'Radiante. ' : '') + DIZ[v.estado](v))), !v.tipo && m.c.especiais?.[m.quem]?.radiantes?.includes(radiante(v.nome)) ? el('span', { class: 'p-rad', title: `Se vier radiante, use ${nomeItem(radiante(v.nome))}` }, icone(radiante(v.nome)), el('small', {}, 'se vier')) : null, ['faz', 'tem'].includes(v.estado) ? botao(m.quem, v.nome, m.c) : null, v.posto ? mexer(v.posto, m.c) : null);
  const mexer = (p, c) => { const s = opcoes('', 'Mudar ' + nomeItem(p.n), [['', 'Mudar'], ['-', volta(p).length > 1 ? 'Desmontar e devolver os componentes' : 'Tirar do campeão'], ...[...new Set(c.fases.final.map(u => u.nome))].filter(q => q !== onde(p, c) && cabeEm(q, p.n, c)).map(q => [q, 'Passar para ' + q])]); s.removeAttribute('id'); s.className = 'p-mexer'; s.onchange = () => s.value === '-' ? soltar(p) : s.value && passar(p, s.value, c); return s; };
  function cartao(m, marcado) {
    const alheios = marcado.filter(n => GRUPOS.artefatos[1].includes(n) && !m.usados.includes(n) && !(m.c.especiais?.[m.quem]?.artefatos || []).includes(n));
    return el('article', { class: 'p-cartao', style: '--c:' + cor(m.quem) }, el('header', {}, retrato(m.quem), el('div', {}, el('small', {}, PAPEL[m.papel]), el('b', {}, m.quem))), marcado.length ? melhor(m) || el('p', { class: 'nota' }, 'O que você marcou rende mais em outro campeão.') : null, el('ol', {}, m.vagas.map(v => vaga(v, m))),
      ...(m.outras.length ? [el('p', { class: 'p-outras' }, 'Também serve: ', m.outras.map(n => el('span', { title: receita.get(n).map(nomeItem).join(' + ') }, icone(n), nomeItem(n), daPara(n) || tenho.includes(n) ? botao(m.quem, n, m.c) : null)))] : []),
      ...[...new Set(alheios)].map(a => { const aqui = Object.entries(m.c.especiais || {}).filter(([q, g]) => q !== m.quem && g.artefatos?.includes(a)).map(([q]) => q); return el('p', { class: 'nota' }, `${nomeItem(a)} não é indicado para ${m.quem}. `, aqui.length ? `Nesta comp, vai melhor em ${aqui.join(' ou ')}.` : ''); }));
  }

  // O que foi marcado vale no app todo. Cada barra, resumo e destaque se refaz quando a marcação muda.
  const ouvintes = new Set(), somar = (n, outro) => {
    // Componente soma a cada clique. Item pronto só entra uma vez: se já está solto ou em um campeão, o app pergunta se há outro igual.
    if (outro !== true && !COMP.includes(n) && (tenho.includes(n) || postos.some(p => p.n === n))) { repetido = n; mudou(); } else if (tenho.length < 20) fazer(() => tenho.push(n));
  }, tirar = n => { const i = tenho.lastIndexOf(n); if (i >= 0) fazer(() => tenho.splice(i, 1)); };
  function mudou() { podar(); ajeitar(cPag); ajeitar(cDoca); guarda(); for (const f of ouvintes) if (f.no.isConnected) f(); else ouvintes.delete(f); destacar(); }
  const vivo = (no, f) => { const g = () => no.replaceChildren(...f().filter(Boolean)); g.no = no; ouvintes.add(g); g(); return no; };
  const quantos = n => tenho.filter(x => x === n).length;
  const jaTem = () => { if (!repetido) return null; const n = repetido, q = [...new Set(postos.filter(p => p.n === n).map(p => onde(p, cPag)).filter(Boolean))]; return el('div', { class: 'p-jatem', role: 'status' }, icone(n), el('span', {}, el('b', {}, nomeItem(n)), q.length ? ` já está em ${q.join(' e ')}.` : ' já está marcado. Clique no campeão que vai levar.'), btn('Tenho outro igual', () => somar(n, true), 'tab'), btn('Fechar', () => { repetido = ''; mudou(); }, 'tab')); };
  const barra = (comNova = true) => vivo(el('div', { class: 'p-barra' }), () => [el('div', { class: 'p-comps', role: 'group', 'aria-label': 'Componentes que você tem' }, COMP.map(n => el('button', { 'aria-pressed': quantos(n) > 0, 'aria-label': `${nomeItem(n)}, ${quantos(n)}`, title: nomeItem(n) + '. Clique para somar, botão direito para tirar', onclick: () => somar(n), oncontextmenu: e => { e.preventDefault(); tirar(n); } }, icone(n), quantos(n) ? el('i', { class: 'qtd' }, quantos(n)) : null))),
    tenho.length || postos.length || augs.length || passado.length ? el('p', { class: 'p-tem' }, [...new Set(tenho)].filter(n => !usar || !COMP.includes(n)).map(n => el('button', { class: 'tab', title: 'Tirar', onclick: () => tirar(n) }, nomeItem(n) + (quantos(n) > 1 ? ` ${quantos(n)}x` : '') + ' ×')), controles()) : null, comNova ? novaPartida() : null]);
  // Quanto um item importa agora: primeiro o que falta no carregador, depois no tanque, depois nos outros, na ordem do guia. O que já está feito sai da conta.
  // O que não é ideal de ninguém vem depois, pela letra.
  function importancia(c) {
    const tq = tanque(c), leva = Object.keys(c.itens).filter(q => c.itens[q].length && q !== c.carregador && q !== tq), falta = new Map(), f = q => { if (!falta.has(q)) { const ideais = c.itens[q] || []; falta.set(q, naVaga(q, ideais, c).filter(v => !v.p).map(v => v.n).sort((a, b) => ideais.indexOf(a) - ideais.indexOf(b))); } return falta.get(q); };
    return (q, n) => { const base = q === c.carregador ? 100 : q === tq ? 80 : leva.includes(q) ? 60 - 3 * leva.indexOf(q) : 30, i = f(q).indexOf(base1(n)), o = ORDEM(nota(c, q, n).letra);
      return i >= 0 ? { peso: base - 12 * i, diz: `${ocupa(q, c) + i + 1}º item ideal de ${q}${q === c.carregador ? ', que carrega a comp' : q === tq ? ', o tanque principal' : ''}` } : { peso: 10 - 20 * o + base / 10 }; };
  }
  // Os 3 itens de um campeão: o que está feito ocupa a vaga dele, e o resto são os ideais que ainda faltam.
  const naVaga = (q, ideais, c) => { const f = dele(q, c); return Nucleo.vagas(q, ideais, f.map(p => p.n)).map(v => ({ n: v.n, p: v.feito ? f[v.i] : undefined })); };
  const feito = n => el('span', { class: 'ok1', title: nomeItem(n) + ', já feito' }, icone(n));
  function time(c) {
    const nomes = [...new Set([c.carregador, tanque(c), ...Object.keys(c.itens).filter(q => c.itens[q].length), ...c.fases.final.map(u => u.nome).filter(q => dele(q, c).length)])].filter(q => q && (c.itens[q]?.length || dele(q, c).length));
    return el('div', { class: 'p-time' }, nomes.map(q => el('div', { class: ocupa(q, c) > 2 ? 'completo' : dele(q, c).length ? 'comdica' : '', 'data-q': q, style: '--c:' + cor(q) }, rosto(q), el('b', {}, q), el('span', {}, naVaga(q, c.itens[q] || [], c).map(({ n, p }) => p ? el('button', { title: `${nomeItem(n)}, já feito. ${nota(c, q, n).letra ? 'Tier ' + nota(c, q, n).letra + ' em ' + q + '. ' : ''}${nota(c, q, n).porque}. Clique para tirar${volta(p).length > 1 ? ' e devolver os componentes' : ''}`, 'aria-label': `Tirar ${nomeItem(n)} de ${q}`, onclick: () => soltar(p) }, feito(n), letra(nota(c, q, n).letra)) : el('i', { title: nomeItem(n) + ', ainda falta' }, icone(n)))), dicas(c, q))));
  }
  // Quem já tem um item mostra o 2º e o 3º ideal, na ordem do guia e já contando o que está nele. Com 3 itens, some.
  function dicas(c, q) {
    const f = dele(q, c), ideais = c.itens[q]?.length ? c.itens[q] : Nucleo.itensDe(q); if (!f.length || ocupa(q, c) > 2) return null;
    const l = naVaga(q, ideais, c).filter(v => !v.p).map(v => v.n).sort((a, b) => ideais.indexOf(a) - ideais.indexOf(b)).slice(0, 3 - ocupa(q, c)); if (!l.length) return null;
    return el('div', { class: 'p-dicas' }, l.map((n, i) => { const r = receita.get(n) || [], ok = tenho.includes(n) || daPara(n), t = r.find(p => tenho.includes(p)), x = nota(c, q, n), dentro = [el('span', { class: 'comselo' }, icone(n), letra(x.letra)), el('div', {}, el('em', {}, `${ocupa(q, c) + i + 1}º item ideal`), el('b', {}, nomeItem(n)), el('small', {}, r.map(icone), ok ? 'Montar agora' : t ? `falta ${nomeItem(r[r[0] === t ? 1 : 0])}` : null))];
      return ok ? el('button', { 'aria-label': `Montar ${nomeItem(n)} em ${q}`, title: 'Clique para montar', onclick: () => montarEm(q, n, c) }, dentro) : el('div', { title: r.map(nomeItem).join(' + ') }, dentro); }));
  }
  // No tabuleiro, o item feito aparece embaixo do campeão com destaque, e o que falta fica apagado.
  function noTabuleiro() {
    document.querySelectorAll('.vaga[data-dono]').forEach(v => {
      const q = v.dataset.dono; let m = v.querySelector('.mini'); if (!v.ideais) v.ideais = m ? [...m.querySelectorAll('.ico')].map(x => x.dataset.ico).filter(Boolean) : [];
      const c = v.closest('#doca') ? cDoca : cPag; if (!dele(q, c).length && !v.mexido) return; v.mexido = true; if (!m) v.append(m = el('div', { class: 'mini' }));
      m.replaceChildren(...naVaga(q, v.ideais, c).map(({ n, p }) => p ? feito(n) : icone(n))); m.classList.toggle('comfeito', !!dele(q, c).length); m.hidden = !m.children.length;
    });
  }
  // Criar qualquer item com as peças soltas, indicado ou não. Cada item mostra os campeões da comp com o tier dele em cada um, e o clique no campeão monta.
  const nota = window.NotaItem({ T, Nucleo }), ORDEM = l => l ? 'SABCD'.indexOf(l) : 2.5, letra = l => l ? selo(l) : el('i', { class: 'p-sem' }, '–');
  // Os campeões que podem levar o item, do melhor para o pior. Os que não combinam ficam pequenos, no fim.
  function quemLeva(n, r, f, c) {
    const escolha = ({ q, x, cabe }, top, mini) => {
      const b = el('button', { class: top ? 'p-top' : '', title: `${q}: ${x.letra ? 'tier ' + x.letra + '. ' : ''}${x.porque}`, 'aria-label': `${daPara(n) && !tenho.includes(n) ? 'Montar' : 'Colocar'} ${nomeItem(n)} em ${q}${x.letra ? ', tier ' + x.letra : ''}`, onclick: () => f(q) },
        ...(mini ? [rosto(q)] : [letra(x.letra), rosto(q), el('span', {}, el('b', {}, q), el('small', {}, !cabe ? ocupa(q, c) > 2 ? 'Já tem 3 itens' : 'Precisa das 3 vagas' : (top ? 'Melhor aqui. ' : '') + x.porque)), el('small', { class: 'p-vagas', title: 'Vagas ocupadas' }, `${ocupa(q, c)}/3`)]));
      b.disabled = !cabe; return b;
    }, fracos = r.filter(m => m.x.letra === 'D');
    return [el('div', { class: 'p-quem' }, r.filter(m => m.x.letra !== 'D').map((m, i) => escolha(m, !i && m.cabe))), fracos.length ? el('div', { class: 'p-fracos' }, letra('D'), el('small', {}, 'Não vale a pena:'), fracos.map(m => escolha(m, false, true))) : null];
  }
  // Artefatos e radiantes à mão, embaixo dos campeões: clicar no item e no campeão, ou arrastar o item até o campeão.
  // Os indicados na comp vêm primeiro. Na página da comp fica no alto, ao lado de Campeões para liberar. No painel estreito (curto) começa fechado.
  function especiaisJa(c, curto) {
    const G = [['artefatos', 'Artefatos'], ['radiantes', 'Radiantes']], quem = genteDe(c), corpo = el('div', { class: 'ea-corpo' }), tudo = {}; let ver = !curto, sel = '';
    const posto = n => postos.filter(p => p.n === n), por = (q, n) => { if (!cabeEm(q, n, c)) return; sel = ''; if (tenho.includes(n)) return montarEm(q, n, c); fazer(() => postos.push({ q, n, pronto: true })); };
    const ranking = n => quem.map(q => ({ q, x: nota(c, q, n), cabe: cabeEm(q, n, c) })).sort((a, b) => b.cabe - a.cabe || ORDEM(a.x.letra) - ORDEM(b.x.letra)), topo = new Map(G.flatMap(([g]) => GRUPOS[g][1]).map(n => [n, quem.map(q => nota(c, q, n).letra).sort((a, b) => ORDEM(a) - ORDEM(b))[0]]));
    const ordena = l => [...l].sort((a, b) => ORDEM(topo.get(a)) - ORDEM(topo.get(b)) || ordem(letras.get(a)) - ordem(letras.get(b)));
    const lista = Object.fromEntries(G.map(([g]) => { const todosG = ordena(GRUPOS[g][1]), da = new Set(Object.values(c.especiais || {}).flatMap(x => x[g] || [])), ind = todosG.filter(n => da.has(n)); return [g, { todosG, ind: ind.length > 3 ? ind : todosG.slice(0, 8) }]; }));
    const cartoes = () => (corpo.closest('#doca') || document.getElementById('pagina')).querySelectorAll('.p-time>[data-q]'), limpa = () => { for (const x of cartoes()) { x.classList.remove('p-cai', 'p-sobre'); x.querySelector('.p-solta')?.remove(); x.ondragover = x.ondragleave = x.ondrop = null; } };
    const arrasta = n => e => { e.dataTransfer.setData('text/plain', nomeItem(n)); e.dataTransfer.effectAllowed = 'copy'; for (const x of cartoes()) { const q = x.dataset.q; if (!cabeEm(q, n, c)) continue; x.classList.add('p-cai'); x.append(el('span', { class: 'p-solta' }, letra(nota(c, q, n).letra))); x.ondragover = ev => { ev.preventDefault(); x.classList.add('p-sobre'); }; x.ondragleave = () => x.classList.remove('p-sobre'); x.ondrop = ev => { ev.preventDefault(); limpa(); por(q, n); }; } };
    const peca = (n, comNome) => { const ja = posto(n).length, b = el('button', { class: (comNome ? 'p-op' : 'ea-um') + (ja ? ' ea-ja' : ''), 'data-item': n, draggable: 'true', 'aria-expanded': sel === n, 'aria-label': nomeItem(n) + (topo.get(n) ? ', tier ' + topo.get(n) : ''), title: nomeItem(n) + (ja ? `. Já está em ${posto(n).map(p => onde(p, c)).filter(Boolean).join(' e ')}` : ''), onclick: () => { sel = sel === n ? '' : n; refaz(); }, ondragstart: arrasta(n), ondragend: limpa }, icone(n), comNome ? nomeItem(n) : null, ja ? el('i', { class: 'ea-ok' }, '✓') : letra(topo.get(n))); b.querySelector('.ico')?.removeAttribute('title'); return b; };
    const carta = n => { const em = posto(n).map(p => onde(p, c)).filter(Boolean); return el('section', { class: 'p-carta ea-carta', 'data-item': n }, el('header', {}, icone(n), el('div', {}, el('b', {}, nomeItem(n)), el('small', {}, em.length ? `Já está em ${em.join(' e ')}. Se você tem outro igual, clique em quem vai levar` : 'Clique em quem vai levar')), el('button', { class: 'pa-tira', 'aria-label': 'Fechar', title: 'Fechar', onclick: () => { sel = ''; refaz(); } }, '×')), ...quemLeva(n, ranking(n), q => por(q, n), c).filter(Boolean)); };
    const busca = el('input', { type: 'search', placeholder: 'Buscar', 'aria-label': 'Buscar artefato ou radiante', autocomplete: 'off', oninput: () => { sel = ''; refaz(); } }), abre = el('button', { class: 'tab', onclick: () => { ver = !ver; sel = ''; busca.value = ''; refaz(); } });
    const refaz = () => corpo.replaceChildren(...conteudo().filter(Boolean));
    function conteudo() {
      const on = ver; abre.textContent = on ? 'Esconder' : 'Mostrar'; abre.setAttribute('aria-expanded', on); busca.hidden = !on; if (!on) return [];
      const t = limpo(busca.value).trim(); if (t) { const l = ordena(G.flatMap(([g]) => GRUPOS[g][1]).filter(n => limpo(nomeItem(n) + ' ' + n).includes(t))).slice(0, 12); return [l.length ? el('div', { class: 'ea-achou' }, l.map(n => peca(n, true))) : el('p', { class: 'nota' }, 'Nenhum artefato ou radiante com esse nome.'), l.includes(sel) ? carta(sel) : null]; }
      return G.flatMap(([g, nome]) => { const { todosG, ind } = lista[g], l = tudo[g] ? todosG : [...ind, ...todosG.filter(n => !ind.includes(n) && posto(n).length)]; return [el('div', { class: 'ea-fila' }, el('b', {}, nome), el('div', {}, l.map(n => peca(n)), todosG.length > ind.length ? el('button', { class: 'tab', 'aria-expanded': !!tudo[g], onclick: () => { tudo[g] = !tudo[g]; if (!tudo[g]) sel = ''; refaz(); } }, tudo[g] ? 'Só os indicados' : `Ver todos os ${todosG.length}`) : null)), l.includes(sel) ? carta(sel) : null]; });
    }
    if (!curto) cPag = c; if (ajeitar(c)) guarda(); vivo(corpo, conteudo); return el('div', { class: 'ea' }, el('header', {}, el('b', {}, 'Artefatos e radiantes'), busca, abre), corpo);
  }
  function criador(c) {
    if (!c) return tenho.length ? [el('p', { class: 'nota p-livre' }, 'Escolha uma comp para criar qualquer item com essas peças.')] : [];
    const l = [...new Set([...[...receita.keys()].filter(daPara), ...tenho.filter(n => !COMP.includes(n))])], falta1 = n => { const x = receita.get(n), t = x.find(p => tenho.includes(p)); return t && !l.includes(n) ? { n, tem: t, falta: x[x[0] === t ? 1 : 0] } : null; }, perto = [...receita.keys()].map(falta1).filter(Boolean); if (!l.length && !perto.length) return [];
    const quem = genteDe(c), vez = importancia(c);
    // do melhor para o pior. Quem não tem vaga vai para o fim. No empate, vem antes quem o resumo da comp escolheria
    const ranking = n => quem.map(q => ({ q, x: nota(c, q, n), cabe: cabeEm(q, n, c) })).sort((a, b) => b.cabe - a.cabe || ORDEM(a.x.letra) - ORDEM(b.x.letra) || vez(b.q, n).peso - vez(a.q, n).peso), melhorNota = n => { const m = ranking(n)[0]; return m.cabe ? ORDEM(m.x.letra) : 9; }, peso = new Map(), valor = n => { if (!peso.has(n)) { const m = ranking(n)[0]; peso.set(n, m.cabe ? vez(m.q, n).peso : -99); } return peso.get(n); }, porque = n => { const m = ranking(n)[0]; return m.cabe ? vez(m.q, n).diz || `${m.x.porque}, em ${m.q}` : 'Todos estão sem vaga para este item'; };
    l.sort((a, b) => valor(b) - valor(a) || melhorNota(a) - melhorNota(b));
    const abertos = l.filter((n, i) => melhorNota(n) < (i ? 2 : 4)).slice(0, 3); if (l.includes(aberto) && !abertos.includes(aberto)) abertos.push(aberto); const resto = l.filter(n => !abertos.includes(n) || n === aberto);
    const carta = n => { const r = ranking(n), pronto = tenho.includes(n); return el('section', { class: 'p-carta' + (n === l[0] && melhorNota(n) < 3 ? ' p-1o' : ''), 'data-item': n }, n === l[0] && melhorNota(n) < 3 ? el('em', { class: 'p-selo1' }, 'Mais importante agora') : null, el('header', {}, el('i', { class: 'p-num' }, `${l.indexOf(n) + 1}º`), icone(n), el('div', {}, el('b', {}, nomeItem(n)), el('small', { class: 'p-pq' }, porque(n)), r[0].cabe ? el('small', {}, pronto ? 'Está pronto. Clique em quem vai levar' : 'Dá para fazer. Clique em quem vai levar') : null)),
      ...quemLeva(n, r, q => { aberto = ''; montarEm(q, n, c); }, c)); };
    // Com mais uma peça: tudo que os componentes marcados podem virar, do melhor para o pior, com o que falta e quem leva.
    perto.sort((a, b) => valor(b.n) - valor(a.n) || melhorNota(a.n) - melhorNota(b.n)); const bons = perto.filter(x => melhorNota(x.n) < 4), curto = l.length ? bons.slice(0, 6) : bons, vistos = todos ? perto : curto, mais = perto.length - curto.length;
    const linha = ({ n, tem, falta }, i) => { const r = ranking(n), bom = r.filter(m => m.cabe && m.x.letra !== 'D').slice(0, 3); const um = !i && !l.length && melhorNota(n) < 3; return el('div', { class: 'p-perto' + (um ? ' p-1o' : ''), 'data-item': n }, um ? el('em', { class: 'p-selo1' }, 'Mais importante agora') : null, icone(n), el('div', {}, el('b', {}, el('i', { class: 'p-num' }, `${i + 1}º`), ' ' + nomeItem(n)), um ? el('small', { class: 'p-pq' }, porque(n)) : null, el('small', {}, icone(tem), '+', icone(falta), `falta ${nomeItem(falta)}`)),
      el('div', { class: 'p-leva' }, bom.length ? bom.map(({ q, x }) => el('span', { title: `${q}: ${x.letra ? 'tier ' + x.letra + '. ' : ''}${x.porque}` }, letra(x.letra), rosto(q), el('b', {}, q))) : el('small', {}, r[0].cabe ? 'Não vale a pena nesta comp' : 'Sem vaga para ele'))); };
    const lista1 = perto.length ? el('div', { class: 'p-livre p-falta1' }, el('b', {}, 'Com mais um componente, do mais importante para o menos'), vistos.length ? el('div', {}, vistos.map(linha)) : null, mais ? el('button', { class: 'tab', 'aria-expanded': todos, onclick: () => { todos = !todos; mudou(); } }, todos ? 'Mostrar menos' : `Ver mais ${mais}`) : null) : null;
    return [abertos.length ? el('div', { class: 'p-cartas' }, abertos.map(carta)) : null, resto.length ? el('div', { class: 'p-livre' }, el('b', {}, 'Outros itens que dá para fazer'), el('div', {}, resto.map(n => el('button', { class: 'p-op', 'aria-expanded': aberto === n, title: nomeItem(n), onclick: () => { aberto = aberto === n ? '' : n; mudou(); } }, icone(n), nomeItem(n), ranking(n)[0].cabe ? el('span', { class: 'p-em' }, letra(ranking(n)[0].x.letra), ' em ' + ranking(n)[0].q) : null)))) : null, lista1,
      el('p', { class: 'nota p-regra' }, 'A ordem começa pelo que falta no carregador, depois no tanque e nos outros, e muda com o que você já fez. S é o melhor, C é o mais fraco que ainda serve. A ordem e o tier em cada campeão são sugestão nossa, a partir dos itens que o guia indica.')].filter(Boolean);
  }
  // O item que veio de um aprimoramento. A pessoa marca o que apareceu, vê o que encaixa melhor na comp e diz o que pegou. Só então ele entra nos itens dela.
  const temJa = n => tenho.includes(n) || postos.some(p => p.n === n), pegou = (k, l) => !!veio[k]?.peg.includes(l.id), anota = (k, f) => { const v = veio[k] || { op: [], peg: [] }; veio = { ...veio, [k]: { op: v.op, peg: v.peg, ...f(v) } }; };
  // Se a pessoa tirou o item por outro caminho, ele deixa de constar como pego. Componente pode ter sido gasto em um item, então fica.
  function podar() { for (const k of Object.keys(veio)) { if (!augs.includes(k)) { const { [k]: _, ...resto } = veio; veio = resto; continue; } const l = linhas(k), fica = veio[k].peg.filter(id => { const x = l.find(y => y.id === id); return x && (COMP.includes(x.n) || temJa(x.n)); }); if (fica.length !== veio[k].peg.length) anota(k, () => ({ peg: fica })); } }
  const devolve = n => { const i = tenho.lastIndexOf(n); if (i >= 0) tenho.splice(i, 1); else { const p = postos.find(x => x.n === n && x.pronto); if (p) postos = postos.filter(x => x !== p); } };
  const fila = (c, n) => { const vez = importancia(c); return genteDe(c).map(q => ({ q, x: nota(c, q, n), cabe: cabeEm(q, n, c), peso: vez(q, n).peso })).sort((a, b) => b.cabe - a.cabe || ORDEM(a.x.letra) - ORDEM(b.x.letra) || b.peso - a.peso); };
  // Quanto cada item que veio vale nesta comp. O componente vale pelo melhor item que ele ajuda a fazer.
  function encaixa(c, n) {
    if (COMP.includes(n)) { let b = null; for (const [i, rec] of receita) { if (!rec?.includes(n)) continue; const m = fila(c, i)[0], outro = rec[rec[0] === n ? 1 : 0], ja = tenho.includes(outro), v = m?.cabe ? m.peso + (ja ? 100 : 0) : -99; if (!b || v > b.v) b = { v, i, m, ja }; } return b?.m?.cabe ? { v: b.v, diz: `${b.ja ? 'Já faz' : 'Ajuda a fazer'} ${nomeItem(b.i)}, para ${b.m.q}` } : { v: -99, diz: 'Não encaixa nesta comp agora' }; }
    const m = fila(c, n)[0]; if (n.startsWith('Tactician')) return { v: 300, diz: 'Aumenta o time, serve em qualquer campeão', letra: '' };
    return !m?.cabe ? { v: -99, diz: 'Todos estão sem vaga', letra: '' } : m.x.letra === 'D' ? { v: -50, diz: 'Não encaixa nesta comp', letra: 'D' } : { v: 100 - 20 * ORDEM(m.x.letra) + m.peso / 100, diz: `${m.x.porque}. Melhor em ${m.q}`, letra: m.x.letra };
  }
  const pegar = (k, l, c, ligar) => fazer(() => { veioAberto = ''; anota(k, v => ({ peg: [...v.peg, l.id] })); if (ligar) return; const m = COMP.includes(l.n) ? null : fila(c, l.n).find(x => x.cabe && ORDEM(x.x.letra) < 3); if (!m) return void tenho.push(l.n); const p = fixar({ q: m.q, n: l.n, pronto: true }, m.q, c); p.auto = { [chave(c)]: 1 }; postos.push(p); });
  const largar = (k, l) => fazer(() => { anota(k, v => ({ peg: v.peg.filter(x => x !== l.id) })); devolve(l.n); }), tiraAug = k => fazer(() => { for (const l of linhas(k)) if (pegou(k, l)) devolve(l.n); augs = augs.filter(y => y !== k); });
  const NOMES1 = { artefatos: 'artefato', radiantes: 'radiante', emblemas: 'emblema', prontos: 'item completo', componentes: 'componente' }, tipoDe = {};
  function oQueVeio(c, k) {
    const d = dele1(k); if (!d.fixos.length && !d.tipos.length) return null;
    const ls = linhas(k).map(l => ({ l, e: encaixa(c, l.n), sim: pegou(k, l) })).sort((a, b) => b.e.v - a.e.v), algum = ls.some(x => x.sim && !x.l.fixo), livres = ls.filter(x => !x.l.fixo), op = livres.length, aberto1 = d.tipos.length && (veioAberto === k || !op && !d.fixos.length);
    const linha = ({ l, e, sim }) => { const p = sim && postos.find(x => x.n === l.n && x.pronto), q = p && onde(p, c), top = !l.fixo && op > 1 && !algum && l === livres[0].l && e.v > 0, solto = tenho.includes(l.n), comp1 = COMP.includes(l.n);
      return el('div', { class: 'pv-um' + (sim ? ' pv-sim' : top ? ' p-1o' : algum && !l.fixo ? ' pv-nao' : ''), 'data-item': l.n }, icone(l.n), el('div', {}, top ? el('em', {}, 'Melhor para a comp') : null, el('b', {}, nomeItem(l.n)), el('small', {}, !sim ? e.diz : q ? `Peguei, está com ${q}` : solto ? 'Peguei, está nos seus itens' : comp1 ? 'Peguei, já usado em um item' : 'Peguei, sem lugar bom nesta comp')), e.letra !== undefined && !sim ? letra(e.letra) : null,
        p ? mexer(p, c) : null, sim ? (p || solto ? el('button', { class: 'pa-tira', title: 'Não peguei', 'aria-label': `Não peguei ${nomeItem(l.n)}`, onclick: () => largar(k, l) }, '×') : null) : [!comp1 && temJa(l.n) ? btn('É o que já marquei', () => pegar(k, l, c, true), 'p-montar pv-ja') : null, btn(!comp1 && temJa(l.n) ? 'É outro' : 'Peguei', () => pegar(k, l, c), 'p-montar'), l.fixo ? null : el('button', { class: 'pa-tira', title: 'Tirar da lista', 'aria-label': `Tirar ${nomeItem(l.n)} da lista`, onclick: () => fazer(() => anota(k, v => ({ op: v.op.filter(o => o.id !== l.id) }))) }, '×')]); };
    const escolhas = () => {
      const t0 = d.tipos.includes(tipoDe[k]) ? tipoDe[k] : d.tipos[0], varias = d.escolhe.includes(t0), todosT = [...(t0 === 'prontos' ? [...receita.keys()].filter(n => n.startsWith('Tactician') && !GRUPOS.prontos[1].includes(n)) : []), ...GRUPOS[t0][1]].filter(n => t0 !== 'prontos' || !d.de || receita.get(n)?.includes(d.de)).map(n => [n, encaixa(c, n)]).sort((a, b) => t0 === 'componentes' ? 0 : b[1].v - a[1].v);
      const grade = el('div', { class: 'pv-grade' }), q = el('input', { type: 'search', placeholder: `Buscar ${NOMES1[t0]}`, 'aria-label': `Buscar ${NOMES1[t0]}`, autocomplete: 'off' });
      const por = n => { const l = { n, id: 'o' + (1 + Math.max(0, ...(veio[k]?.op || []).map(o => +o.id.slice(1) || 0))) }; if (!varias && (COMP.includes(n) || !temJa(n))) { passado.push([[...tenho], [...postos], [...augs], veio]); anota(k, v => ({ op: [...v.op, l] })); const fica = passado.pop(); pegar(k, l, c); passado[passado.length - 1] = fica; } else { veioAberto = k; fazer(() => anota(k, v => ({ op: [...v.op, l] }))); } };
      const lista = () => { const t = limpo(q.value).trim(), l = todosT.filter(([n]) => !t || limpo(nomeItem(n) + ' ' + n).includes(t)); grade.replaceChildren(...(l.length ? l.map(([n, e]) => el('button', { class: t && l.length < 9 ? 'p-op' : 'ea-um', 'data-item': n, title: `${nomeItem(n)}. ${e.diz}`, 'aria-label': nomeItem(n), onclick: () => por(n) }, icone(n), t && l.length < 9 ? nomeItem(n) : null, e.letra === undefined ? null : letra(e.letra))) : [el('p', { class: 'nota' }, 'Nenhum com esse nome.')])); }; q.addEventListener('input', lista); q.addEventListener('keydown', e => { if (e.key === 'Enter') grade.querySelector('button')?.click(); }); lista();
      return [el('p', { class: 'nota' }, varias ? 'Marque as opções que apareceram. O guia mostra a melhor para a comp, e você diz qual pegou.' : 'Clique no que veio. Ele já entra nos seus itens.'), d.tipos.length > 1 ? el('div', { class: 'chips', role: 'group', 'aria-label': 'Tipo de item' }, d.tipos.map(g => el('button', { class: 'tab', 'aria-pressed': g === t0, onclick: () => { tipoDe[k] = g; veioAberto = k; mudou(); } }, GRUPOS[g][0]))) : null, todosT.length > 12 ? q : null, grade];
    };
    return el('div', { class: 'pv', 'data-veio': k }, el('header', {}, el('b', {}, d.tipos.length ? 'O que veio' : 'O que ele dá'), d.tipos.length && (op || d.fixos.length) ? btn(aberto1 ? 'Fechar' : d.fixos.length && !op ? 'Marcar o que veio depois' : 'Marcar mais um', () => { veioAberto = aberto1 ? '' : k; mudou(); }, 'tab') : null), ls.map(linha), aberto1 ? escolhas().filter(Boolean) : null);
  }
  // Aprimoramentos que a pessoa pegou: ela busca, escolhe e vê o tier de cada um nesta comp. Não muda o que o app sugere e não vai para o overlay.
  const notaAug = window.NotaAug({ T, Nucleo }), { nomeAug, textoAug, iconeAug } = Nucleo, imagem = k => el('img', { src: iconeAug(k), alt: '', loading: 'lazy' });
  function escolhidos(c) {
    const q = el('input', { type: 'search', placeholder: 'Buscar por nome ou efeito, como 10 de ouro', 'aria-label': 'Buscar o aprimoramento que você pegou', autocomplete: 'off' }), achou = el('div', { class: 'pa-achou' });
    // Acha pelo nome, pelo efeito ("10 de ouro") ou pelo nível, nos botões. Cada linha diz o que ele faz.
    let nivel = ''; const niveis = el('div', { class: 'chips', role: 'group', 'aria-label': 'Nível do aprimoramento' }, Object.entries(Nucleo.RARIDADES).map(([g, n]) => el('button', { class: 'tab', 'data-v': g, onclick: () => { nivel = nivel === g ? '' : g; lista(); } }, n)));
    const por = k => { q.value = ''; nivel = ''; fazer(() => augs.push(k)); }, linha = k => el('button', { title: textoAug(k), 'data-aug': k, onclick: () => por(k) }, imagem(k), el('span', {}, el('b', {}, nomeAug(k), el('em', {}, Nucleo.RARIDADES[raridade.get(k)])), el('small', {}, textoAug(k))), letra(notaAug(c, k).letra));
    const lista = () => {
      niveis.hidden = augs.length > 2; niveis.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === nivel)); achou.scrollTop = 0; if (augs.length > 2) return achou.replaceChildren();
      const r = Nucleo.buscarAug(q.value, nivel).filter(([k]) => !augs.includes(k)), so = r.filter(x => x[1] !== 'nivel'), resto = r.filter(x => x[1] === 'nivel'), t = q.value.trim();
      achou.replaceChildren(...(r.length ? [...so.map(([k]) => linha(k)), resto.length && so.length ? el('p', { class: 'nota' }, `Do nível ${Nucleo.RARIDADES[raridade.get(resto[0][0])]}`) : '', ...resto.map(([k]) => linha(k))] : t ? [el('p', { class: 'nota' }, 'Nenhum aprimoramento com esse nome ou efeito.')] : []));
    };
    q.addEventListener('input', lista); q.addEventListener('keydown', e => { if (e.key === 'Enter') achou.querySelector('button')?.click(); else if (e.key === 'Escape') { q.value = ''; nivel = ''; lista(); } });
    const meus = vivo(el('div', { class: 'pa-meus' }), () => { q.hidden = augs.length > 2; lista(); return [...augs.map(k => { const x = notaAug(c, k); return el('div', { class: 'pa-bloco' }, el('div', { class: 'pa-um', 'data-aug': k, title: textoAug(k) }, imagem(k), el('div', {}, el('b', {}, nomeAug(k)), el('small', {}, x.porque + (x.geral ? `. Tier geral ${x.geral}` : ''))), letra(x.letra), el('button', { class: 'pa-tira', 'aria-label': 'Tirar ' + nomeAug(k), title: 'Tirar', onclick: () => tiraAug(k) }, '×')), oQueVeio(c, k)); }), augs.length ? el('p', { class: 'nota' }, 'O tier nesta comp é sugestão nossa. O geral vem da fonte.') : null]; });
    return el('div', { class: 'pa' }, meus, q, niveis, achou);
  }
  // Itens criados em outra comp, com a sugestão de quem fica com cada um. Some quando a pessoa confirma.
  function vieram(c) {
    const k = chave(c), l = postos.filter(p => p.auto?.[k] || onde(p, c) === ''); if (!l.length) return [];
    return [el('section', { class: 'p-vieram' }, el('header', {}, el('div', {}, el('b', {}, 'Quem fica com estes itens?'), el('small', {}, 'Vieram da outra comp ou de um aprimoramento. Esta é a nossa sugestão, mude se quiser.')), l.some(p => p.auto?.[k]) ? btn('Está certo', () => confirmar(c), 'p-montar') : null),
      el('div', {}, l.map(p => { const q = onde(p, c), x = q && nota(c, q, p.n); return el('div', { 'data-item': p.n }, icone(p.n), el('span', {}, el('b', {}, nomeItem(p.n)), el('small', {}, q ? `Fica com ${q}` : 'Sem lugar bom nesta comp')), q ? letra(x.letra) : null, q ? rosto(q) : null, mexer(p, c)); })))];
  }
  const agora = (c, curto) => (curto ? cDoca = c : cPag = c, ajeitar(c) && guarda(), 0) || el('div', { class: 'p-fazer' }, vivo(el('div', {}), () => [time(c)]), vivo(el('div', { class: 'p-vivo' }), () => vieram(c)), curto ? especiaisJa(c, true) : '', vivo(el('div', { class: 'p-fazer' }), () => tenho.length ? criador(c) : [el('p', { class: 'nota' }, postos.length ? 'Marque o próximo componente que cair.' : 'Marque o que caiu e veja o que fazer nesta comp.')]));
  // Destaca nos itens de cada campeão o que já dá para fazer, o que já está pronto e, se não houver nada, o primeiro que só precisa de mais uma peça.
  function destacar() {
    document.querySelectorAll('.pode,.pronto,.quase').forEach(x => x.classList.remove('pode', 'pronto', 'quase')); document.querySelectorAll('.p-sinal').forEach(x => x.remove()); noTabuleiro(); if (!tenho.length && !postos.length) return;
    document.querySelectorAll('#pagina .kit[data-quem], #doca [data-quem], #pagina .perfil').forEach(caixa => {
      const feitos = [...caixa.querySelectorAll('.feito[data-ico]')], alvos = feitos.length ? feitos : [...caixa.querySelectorAll('.ico[data-ico]')], q = caixa.dataset.quem || '', c = caixa.closest('#doca') ? cDoca : cPag, meus = dele(q, c).map(p => base1(p.n)), cheio = q && ocupa(q, c) > 2; let algum = cheio;
      for (const a of alvos) { const n = a.dataset.ico, k = meus.includes(n) ? 'pronto' : cheio ? '' : tenho.includes(n) || daPara(n) ? 'pode' : ''; if (k) { a.classList.add(k); algum = true; if (feitos.length) a.append(el('em', { class: 'p-sinal' }, k === 'pronto' ? '✓ Feito' : q ? botao(q, n, c) : 'Dá para fazer')); } }
      if (!algum && feitos.length) for (const a of alvos) { if (meus.includes(a.dataset.ico)) continue; const r = receita.get(a.dataset.ico), p = r?.find(x => tenho.includes(x)); if (p) { a.classList.add('quase'); a.append(el('em', { class: 'p-sinal' }, 'Falta ' + nomeItem(r[r[0] === p ? 1 : 0]))); break; } }
    });
  }
  new MutationObserver(l => { if (l.some(m => m.target.id === 'pagina' || m.target.id === 'doca')) destacar(); }).observe(document.body, { childList: true, subtree: true });
  const seguir = id => { fixa = id; };

  function pagina() {
    const q = el('input', { type: 'search', id: 'qpecas', placeholder: 'Buscar item', 'aria-label': 'Buscar item' }), grade = el('div', { class: 'opcoes p-opcoes' }), meus = el('div', { class: 'marcas' }), saida = el('div', { class: 'p-saida' });
    const sel = opcoes('pcomp', 'Comp', [['', 'Todas as comps'], ...T.comps.map(c => [c.id, `${c.tier || ''} ${c.nome}`.trim()])]); sel.value = fixa; sel.addEventListener('change', () => { fixa = sel.value; ver(); });
    const abas = el('div', { class: 'chips', role: 'group', 'aria-label': 'Tipo de item' }, Object.entries(GRUPOS).map(([k, [n]]) => el('button', { class: 'tab', 'data-k': k, onclick: () => { aba = k; q.value = ''; lista(); } }, n)));
    const conta = quantos, mais = somar, menos = tirar;
    function lista() {
      abas.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === aba)); const t = limpo(q.value).trim();
      const l = t ? Object.values(GRUPOS).flatMap(g => g[1]).filter(n => limpo(nomeItem(n) + ' ' + n).includes(t)) : GRUPOS[aba][1];
      grade.replaceChildren(...(l.length ? l.map(n => el('button', { 'data-n': n, title: 'Clique para somar, botão direito para tirar', onclick: () => mais(n), oncontextmenu: e => { e.preventDefault(); menos(n); } }, el('span', { class: 'comselo' }, icone(n), el('i', { class: 'qtd', hidden: '' })), el('b', {}, nomeItem(n)))) : [vazio('Nenhum item com esse nome.')])); pintar();
    }
    const pintar = () => grade.querySelectorAll('[data-n]').forEach(b => { const k = conta(b.dataset.n), i = b.querySelector('.qtd'); const no = k < 1 && !COMP.includes(b.dataset.n) && postos.find(p => p.n === b.dataset.n); b.setAttribute('aria-pressed', k > 0); i.textContent = no ? '✓' : k; i.hidden = k < 1 && !no; i.classList.toggle('no', !!no); b.title = no ? onde(no, fixa && T.comps.find(x => x.id === fixa)) ? `Já está em ${onde(no, T.comps.find(x => x.id === fixa))}` : 'Já está com você' : COMP.includes(b.dataset.n) ? 'Clique para somar, botão direito para tirar' : 'Clique para marcar, botão direito para tirar'; });
    function ver() {
      cPag = T.comps.find(x => x.id === fixa) || null; if (ajeitar(cPag)) guarda(); pintar(); meus.replaceChildren(...[jaTem()].filter(Boolean), ...[...new Set(tenho)].map(n => el('button', { class: 'marca1', title: 'Tirar um', onclick: () => menos(n) }, icone(n), nomeItem(n) + (conta(n) > 1 ? ` ${conta(n)}x` : ''), ' ×')), ...controles().filter(Boolean), el('div', { class: 'p-novafila' }, novaPartida()), ...(cPag ? vieram(cPag) : []), ...criador(cPag));
      const c = T.comps.find(x => x.id === fixa);
      if (c) return saida.replaceChildren(el('div', { class: 'p-topo' }, el('h2', {}, selo(c.tier), ' ' + c.nome), usar ? btn('Usar no overlay', () => usar(c)) : null, el('a', { class: 'acao', href: '#comps-' + c.id }, 'Abrir comp')), el('div', { class: 'p-par' }, par(c, tenho).map(m => cartao(m, tenho))), ...outros(c));
      if (!tenho.length && !postos.length) return saida.replaceChildren(vazio('Marque o que você tem e veja em quem usar. Com uma comp escolhida, a resposta é só dela.'));
      const l = T.comps.flatMap(x => par(x, tenho)).filter(m => m.valor > 0).sort((a, b) => b.valor - a.valor || ordem(a.c.tier) - ordem(b.c.tier)), vistos = new Set(), unicos = p => l.filter(m => m.papel === p && !vistos.has(p + m.quem) && vistos.add(p + m.quem)).slice(0, 4);
      const bloco = p => { const u = unicos(p); return el('section', {}, el('h2', {}, p === 'carry' ? 'Melhores carregadores para isso' : 'Melhores tanques para isso'), ...(u.length ? u.map((m, i) => { const k = cartao(m, tenho.filter(n => m.usados.includes(n))); k.querySelector('header').append(el('a', { class: 'p-de', href: '#comps-' + m.c.id }, selo(m.c.tier), ' ' + m.c.nome)); if (!i) k.classList.add('p-um'); return k; }) : [vazio('Nenhum do guia aproveita o que você marcou.')])); };
      saida.replaceChildren(el('div', { class: 'p-par' }, bloco('carry'), bloco('tank')));
    }
    // os demais campeões da comp que levam item, só quando há algo marcado que serve neles
    const outros = c => { const l = Object.keys(c.itens).filter(k => k !== c.carregador && k !== tanque(c) && normais(c, k).length).concat([...new Set(c.fases.final.map(u => u.nome))].filter(k => dele(k, c).length && !normais(c, k).length)).map(k => ({ papel: 'apoio', ...montar(c, k, tenho) })).filter(m => m.valor > 0); return l.length ? [el('h2', { class: 'p-tit' }, 'Outros campeões que aproveitam'), el('div', { class: 'p-par' }, l.map(m => cartao(m, tenho)))] : []; };
    ver.no = saida; ouvintes.add(ver); q.addEventListener('input', lista); lista(); ver();
    return [band(el('h1', {}, 'Montar itens'), el('p', { class: 'nota' }, 'Marque componentes, artefatos, radiantes, emblemas e itens prontos. Clique de novo no componente para somar. Quando der para fazer um item, clique no campeão que vai levar: as peças saem daqui e o item ocupa a vaga dele.'), el('div', { class: 'filtros' }, sel, abas, q), grade, meus), claro(saida),
      band(el('p', { class: 'nota' }, 'Itens e artefatos por campeão vêm das fontes de cada comp. A mesma peça pode servir a mais de um campeão. Quem é o tanque, a ordem de prioridade e os radiantes por campeão são sugestão nossa. O guia não lê a partida: só usa o que você marca.'))];
  }
  return { pagina, barra, novaTopo, agora, especiaisJa, escolhidos, destacar, seguir };
};
