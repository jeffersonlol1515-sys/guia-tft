{
const { T, el, cor, porNome, icone, retrato, tabuleiro, traits, itens, componentes, splash, loja, selo, trocas, nomeCondicao, textoAug, especiais, aprimoramentos, porNivel, noNivel, plano, AVISO } = Nucleo, $ = i => document.getElementById(i);
const ler = (k, p) => { try { return localStorage.getItem('o-' + k) ?? p; } catch { return p; } }, gravar = (k, v) => { try { v == null ? localStorage.removeItem('o-' + k) : localStorage.setItem('o-' + k, v); } catch {} };
const ABAS = { comps: 'Comps', times: 'Times', inicio: 'Início rápido', unidades: 'Unidades', itens: 'Itens', traits: 'Traits', aprimoramentos: 'Aprimoramentos', componentes: 'Componentes', dicas: 'Dicas' }, ids = window.TFT_IDS || {};
const ESTADO = { indisponivel: 'Falta a liberação da Overwolf para receber os dados da loja.', esperando: 'Pronto. Abra o TFT.', ligado: 'Ligado. A loja está sendo marcada.', admin: 'O TFT está aberto como administrador. Abra o Guia TFT do mesmo jeito.', erro: 'A Overwolf não respondeu. Use o Planejador de Equipe por enquanto.' };
let comp = Nucleo.minha(T.comps.find(c => c.id === ler('comp', window.janela?.inicial))) || null, aba = ABAS[ler('aba')] ? ler('aba') : 'inicio', abaFaixa = ABAS[ler('aba-faixa')] ? ler('aba-faixa') : 'times', nv = +ler('nv', 4) || 4, modo = 'painel', ajuda = false, copiou = true, estado = 'indisponivel', busca = '', estilo = '';
$('patch').textContent = `Set ${T.set} · ${T.patch}`;
const botoes = (o, atual, f, cls = '') => el('div', { class: 'tabs ' + cls }, Object.entries(o).map(([k, n]) => el('button', { class: 'tab', 'aria-pressed': k === atual, onclick: () => { f(k); desenhar(); } }, n)));
const mapa = c => Nucleo.mapa(c, nv, n => { nv = n; gravar('nv', n); desenhar(); });
const avisar = () => window.janela?.comp(comp ? { id: comp.id, ids: comp.fases.final.map(u => ids[u.nome]).filter(Boolean), carregador: ids[comp.carregador] } : null);
const ir = m => { if (window.janela) window.janela.modo(m); else trocar(m); };
function escolher(c) { comp = Nucleo.minha(c) || null; ajuda = false; editor = null; if (c && aba === 'comps') gravar('aba', aba = 'times'); if (c && abaFaixa === 'comps') gravar('aba-faixa', abaFaixa = 'times'); gravar('comp', c?.id); avisar(); desenhar(); if (modo === 'painel') $('corpo').scrollTop = 0; }
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
const ESTILOS = { 'Reroll': 'Reroll', 'Nível': 'Nível 8 e 9' };
function lista() {
  const caixa = el('div'), q = el('input', { id: 'q', type: 'search', placeholder: 'Comp ou campeão', 'aria-label': 'Comp ou campeão', value: busca });
  const s = el('select', { id: 'estilo', 'aria-label': 'Estilo' }, el('option', { value: '' }, 'Todo estilo'), Object.entries(ESTILOS).map(([v, n]) => el('option', { value: v }, n))); s.value = estilo;
  const upd = () => {
    busca = q.value; estilo = s.value;
    const r = T.comps.filter(c => c.estilo.startsWith(estilo) && limpo(c.nome + ' ' + c.fases.final.map(u => u.nome).join(' ')).includes(limpo(busca)));
    const faixa = c => c.condicao ? 'Condicionais' : c.tier ? 'Tier ' + c.tier : '';
    caixa.replaceChildren(...(r.length ? r.flatMap((c, i) => [!i && faixa(c) || i && faixa(c) !== faixa(r[i - 1]) ? el('h3', { class: 'faixa-tier' }, faixa(c)) : '', el('button', { class: 'cartaz', 'data-comp': c.id, 'aria-pressed': c.id === comp?.id, style: '--s:' + splash(c), onclick: () => escolher(c) }, el('b', {}, selo(c.tier), c.nome), el('small', {}, c.condicao ? 'Com ' + nomeCondicao(c) : c.estilo),
      el('div', { class: 'rostos' }, c.fases.final.map(u => { const f = retrato(u.nome) || el('span', {}, u.nome); f.style.setProperty('--c', cor(u.nome)); f.title = u.nome; return f; })))]) : [el('p', { class: 'nota' }, 'Nenhuma comp encontrada.')]));
  };
  q.oninput = s.oninput = upd; upd();
  return el('div', {}, el('div', { class: 'busca' }, q, s), caixa);
}
async function marcar() {
  if (ajuda) { ajuda = false; return desenhar(); }
  try { copiou = window.janela ? await window.janela.copiar(comp.codigo) : (await navigator.clipboard.writeText(comp.codigo), true); } catch { copiou = false; }
  ajuda = true; desenhar();
}
const passos = () => el('div', { class: 'ajuda', role: 'status' }, el('b', {}, copiou ? 'Marcar pelo TFT: código copiado' : 'Não consegui copiar. Copie este código: ' + comp.codigo),
  el('ol', {}, ['Abra o Planejador de Equipe e escolha Colar Equipe (Paste Team).', 'Ligue os lembretes na partida (In Game Reminders).', 'O TFT marca na loja os campeões desta comp.'].map(t => el('li', {}, t))),
  el('b', {}, 'Moldura ao vivo do Guia TFT'), el('div', {}, ESTADO[estado]), el('button', { id: 'ajustar', onclick: () => window.janela?.ajustar(true) }, 'Ver molduras e ajustar à loja'));
const heroi = () => el('div', { class: 'heroi', style: '--s:' + splash(comp) }, el('h1', {}, selo(comp.tier), comp.nome), el('p', {}, comp.estilo), el('button', { class: 'marcar', id: 'marcar', onclick: marcar }, 'Marcar na loja'));
// O essencial da comp em uma tela. É fixo por comp: não muda com a partida.
function essencial(c) {
  const ordem = k => 'SABCD'.indexOf(Nucleo.letraAug.get(k) || 'D'), augs = Object.values(c.aprimoramentos || {}).flat().sort((a, b) => ordem(a) - ordem(b)).slice(0, 7), esp = Object.entries(c.especiais || {}).filter(([, g]) => g.artefatos?.length).sort(([a], [b]) => (b === c.carregador) - (a === c.carregador)).slice(0, 3);
  const linha = (q, l) => { const r = retrato(q) || el('span', {}, q); r.style.setProperty('--c', cor(q)); r.title = q; return el('div', { class: 'quemusa' }, r, el('span', {}, l.slice(0, 4).map(Nucleo.comSelo))); };
  return [...(augs.length ? [el('h3', {}, 'Melhores aprimoramentos'), el('div', { class: 'augs1' }, augs.map(k => el('span', { class: 'comselo', title: `${Nucleo.nomeAug(k)}: ${textoAug(k)}` }, el('img', { src: Nucleo.iconeAug(k), alt: Nucleo.nomeAug(k) }), selo(Nucleo.letraAug.get(k)))))] : []),
    ...(esp.length ? [el('h3', {}, 'Artefatos'), ...esp.map(([q, g]) => linha(q, g.artefatos))] : []), ...(c.emblemas?.length ? [el('h3', {}, 'Emblemas'), el('div', { class: 'augs1' }, c.emblemas.slice(0, 6).map(e => Nucleo.comSelo(e.nome)))] : [])];
}
// Uma ficha por campeão do time final: custo, traits, itens e a meta de estrelas do guia.
const unidades = c => el('div', { class: 'fichas' }, [...c.fases.final.map(u => u.nome)].sort((a, b) => (b === c.carregador) - (a === c.carregador) || !!c.itens[b]?.length - !!c.itens[a]?.length || porNome.get(a).custo - porNome.get(b).custo).map(n => el('div', { class: 'ficha1', style: '--c:' + cor(n) }, retrato(n), el('div', {}, el('b', {}, n, el('i', {}, porNome.get(n).custo)), el('small', {}, porNome.get(n).traits.map(Nucleo.nomeTrait).join(', ')),
  c.tresEstrelas.includes(n) ? el('em', {}, '★★★ objetivo') : null), c.itens[n]?.length ? el('span', {}, c.itens[n].map(icone)) : null)));
// As traits do time final, com quem entra em cada uma.
const sinergias = c => el('div', { class: 'fichas' }, Nucleo.calcularTraits(c.fases.final.map(u => u.nome)).map(t => el('div', { class: 'ficha1 sin' + (t.ativo ? ' on' : '') }, Nucleo.icTrait(t.nome), el('div', {}, el('b', {}, `${t.total} ${Nucleo.nomeTrait(t.nome)}`), el('small', {}, t.ativo ? 'Ativa' : t.proximo ? `Falta ${t.proximo - t.total}` : '')),
  el('span', {}, c.fases.final.map(u => u.nome).filter(n => porNome.get(n).traits.includes(t.nome)).map(n => { const r = retrato(n) || el('span', {}); r.style.setProperty('--c', cor(n)); r.title = n; return r; })))));
// Alterar: a pessoa muda o time do nível que está na tela. Clique em um campeão e depois na casa nova, ou em uma casa vazia para pôr alguém.
let editor = null, buscaE = '', custoE = 0;
const meuTime = f => { const t = Nucleo.lerMeus(), c = comp.guia || comp, m = t[c.id] || { niveis: {}, leva: [] }; f(m); if (Object.keys(m.niveis).length) t[c.id] = m; else delete t[c.id]; gravar('meus', JSON.stringify(t)); comp = Nucleo.minha(c); avisar(); desenhar(); };
const doNivel = () => noNivel(comp, nv), porTime = us => meuTime(m => { m.niveis[doNivel().n] = us.map(({ nome, linha, coluna }) => ({ nome, linha, coluna })); });
const pede = (t, f, cls = '') => el('button', { class: 'pede ' + cls, onclick: f }, t);
function editar(us) {
  const em = k => us.find(u => u.linha + ',' + u.coluna === k), casa = editor.casa, u = casa && em(casa), [l, c] = (casa || '').split(',').map(Number);
  const clicar = (l2, c2, n) => { const k = l2 + ',' + c2; if (u && k !== casa) { const outro = em(k); editor = { casa: null }; return porTime(us.map(x => x === u ? { ...x, linha: l2, coluna: c2 } : x === outro ? { ...x, linha: l, coluna: c } : x)); } editor = { casa: k === casa ? null : k, lista: !n && k !== casa }; desenhar(); };
  const tab = tabuleiro(us, clicar, comp); tab.querySelectorAll('[draggable]').forEach(x => x.removeAttribute('draggable')); if (casa) { const b = tab.querySelector(`[data-casa="${casa}"]`); (b.closest('.vaga') || b).classList.add('sel'); }
  const por = n => { editor = { casa: null }; porTime([...us.filter(x => x !== u && x.nome !== n), { nome: n, linha: l, coluna: c }]); };
  const leva = u && !(comp.guia || comp).itens[u.nome]?.length && Nucleo.itensDe(u.nome).length, levando = u && !!comp.itens[u.nome]?.length;
  return [tab, el('p', { class: 'nota' }, u ? `${u.nome}: clique em outra casa para mover ou trocar de lugar.` : casa ? 'Escolha quem entra nesta casa.' : `${us.length} no time, nível ${doNivel().n}. Clique em um campeão para mudar, ou em uma casa vazia para pôr alguém.`),
    u ? el('div', { class: 'pedes' }, pede('Trocar campeão', () => { editor.lista = !editor.lista; desenhar(); }), us.length > 1 ? pede('Tirar', () => { editor = { casa: null }; porTime(us.filter(x => x !== u)); }) : null, leva ? pede(levando ? 'Não leva item' : 'Leva item', () => meuTime(m => { m.niveis[doNivel().n] ||= us; m.leva = levando ? m.leva.filter(n => n !== u.nome) : [...(m.leva || []), u.nome]; })) : null) : null,
    casa && editor.lista ? banco(us, por) : null].filter(Boolean);
}
function banco(us, por) {
  const q = el('input', { id: 'qe', type: 'search', placeholder: 'Buscar campeão', 'aria-label': 'Buscar campeão', value: buscaE }), g = el('div', { class: 'loja' }), tem = new Set(us.map(u => u.nome));
  const upd = () => { buscaE = q.value; g.replaceChildren(...T.campeoes.filter(c => (!custoE || c.custo === custoE) && limpo(c.nome + ' ' + c.traits.map(Nucleo.nomeTrait).join(' ')).includes(limpo(buscaE)) && !tem.has(c.nome)).map(c => el('button', { class: 'carta', style: '--c:' + cor(c.nome), title: `${c.nome}: ${c.traits.map(Nucleo.nomeTrait).join(', ')}`, 'data-poe': c.nome, onclick: () => { buscaE = ''; por(c.nome); } }, retrato(c.nome), el('b', {}, nomeCurto(c.nome)), el('i', {}, c.custo), Nucleo.trava(c.nome)))); };
  const custos = el('div', { class: 'custos' }, [1, 2, 3, 4, 5, 7].map(n => el('button', { style: `--c:var(--c${n})`, 'aria-label': 'Custo ' + n, 'aria-pressed': custoE === n, onclick: e => { custoE = custoE === n ? 0 : n; [...custos.children].forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget && !!custoE)); upd(); } }, n)));
  q.oninput = upd; upd(); return el('div', { class: 'banco1' }, el('div', { class: 'busca' }, q, custos), g);
}
// O mapa com o que muda nele, e ao lado quem precisa ser liberado.
function palco() {
  const x = doNivel(), [nvs, tab, nota] = mapa(comp), meu = !!comp.guia;
  const botoesM = el('div', { class: 'pedes' }, pede(editor ? 'Pronto' : 'Alterar time', () => { editor = editor ? null : { casa: null }; desenhar(); }, editor ? 'forte' : ''), modo === 'ampliado' ? null : pede('Trocar comp', () => { editor = null; if (modo === 'faixa') gravar('aba-faixa', abaFaixa = 'comps'); else gravar('aba', aba = 'comps'); desenhar(); }), meu ? pede('Voltar ao time do guia', () => { editor = null; meuTime(m => { m.niveis = {}; }); }) : null);
  const presos = desbloqueios();
  return [nvs, el('div', { class: 'palco1' + (presos.length ? ' com' : '') }, el('div', {}, ...(editor ? editar(x.us) : [tab, nota]), botoesM), presos.length ? el('div', {}, presos) : null)];
}
const P = {
  comps: () => [lista()],
  times: () => { const us = noNivel(comp, nv).us, vs = comp.grupo ? T.comps.filter(c => c.grupo === comp.grupo) : []; return [
    ...(comp.condicao ? [el('p', { class: 'condicao' }, el('b', {}, 'Só com ' + nomeCondicao(comp)), comp.condicao.aprimoramento ? ' ' + textoAug(comp.condicao.aprimoramento) : '')] : []),
    ...(vs.length > 1 ? [el('select', { id: 'variacao', 'aria-label': 'Variação da comp', onchange: e => escolher(vs.find(c => c.id === e.target.value)) }, vs.map(c => el('option', { value: c.id, ...(c.id === comp.id ? { selected: '' } : {}) }, `${c.tier || ''} ${c.nome}`)))] : []), ...palco(), traits(us.map(u => u.nome)), el('h3', {}, 'Todos os níveis'), times(comp)]; },
  inicio: () => [...(modo === 'ampliado' ? [] : [el('h3', {}, 'Time de cada nível'), ...palco()]), ...(modo === 'ampliado' ? desbloqueios() : []), ...essencial(comp)],
  unidades: () => [...desbloqueios(), unidades(comp), el('h3', {}, 'Campeões para comprar'), loja(comp), ...(comp.flex?.length ? [el('h3', {}, 'Peças que você pode trocar'), trocas(comp)] : [])],
  itens: () => { const t = Nucleo.comArtefato(comp); return [...(modo === 'faixa' ? [marcaFeito()] : []), itens(comp), ...(t.length ? [el('h3', {}, 'Com artefato, complete assim'), ...t, el('p', { class: 'aviso' }, 'Artefatos da fonte. Os outros dois são os primeiros itens da comp, sugestão nossa.')] : []), ...(comp.especiais ? [el('h3', {}, 'Se você tiver um destes'), especiais(comp)] : []), fonte()]; },
  aprimoramentos: () => [el('p', { class: 'nota' }, 'Os que combinam com esta comp, do melhor tier para o pior.'), aprimoramentos(comp), fonte()],
  componentes: () => [el('p', { class: 'nota' }, 'O que cada componente vira nesta comp. Em branco, item principal. Apagado, alternativa.'), componentes(comp)],
  traits: () => [el('p', { class: 'nota' }, 'As traits do time final e quem entra em cada uma.'), sinergias(comp)],
  dicas: () => [el('h3', {}, 'Plano de jogo'), plano(comp), el('h3', {}, 'Posicionamento final'), ...(modo === 'faixa' ? [tabuleiro(comp.fases.final, null, comp)] : []), el('p', {}, comp.posicionamento), ...desbloqueios(), el('p', { class: 'aviso' }, AVISO)]
};
const desbloqueios = () => Nucleo.liberar(comp).length ? [el('h3', {}, 'Campeões para liberar'), Nucleo.quemLiberar(comp)] : [];
const fonte = () => T.tiers ? el('p', { class: 'aviso' }, `Tiers: opinião de ${T.tiers.fontes.principal.nome}, patch ${T.tiers.patch}. Não são estatística.`) : '';
const abas = o => botoes(o, o[aba] ? aba : 'itens', k => { aba = k; gravar('aba', k); $('corpo').scrollTop = 0; }, 'abas');
function conteudo() {
  if (modo === 'ampliado') {
    const c = comp || (comp = Nucleo.minha(T.comps[0])), { times: _, comps: _c, ...resto } = ABAS;
    return [lista(), el('div', {}, heroi(), ajuda ? passos() : '', ...P.times()), el('div', {}, abas(resto), ...P[resto[aba] ? aba : 'itens']())];
  }
  return comp ? [heroi(), ajuda ? passos() : '', abas(ABAS), ...P[aba]()] : [lista(), el('p', { class: 'aviso' }, AVISO)];
}
// Faixa: quem leva item vem primeiro, com o carregador na frente e os itens embaixo. Quem só completa o time fica pequeno, ou some.
// Os itens são sempre os ideais do guia. Não mudam com o que foi marcado em Montar itens.
const TAMANHO = { p: .85, m: 1, g: 1.3 }, json = (k, p) => { try { return JSON.parse(ler(k)) ?? p; } catch { return p; } };
// Itens que a pessoa já marcou como feitos no app. Vem desligado e liga em Ajustes. Só mostra o que está feito: os itens do guia e a ordem não mudam,
// e os componentes marcados e as sugestões do app não entram aqui.
// O item que veio de outra comp só aparece aqui depois que a pessoa confirma no app em quem ele fica.
const noDono = p => { const k = comp && Nucleo.chave(comp); return !k ? p.q : p.auto?.[k] ? null : p.por?.[k] ?? p.q; };
const feitos = q => { if (json('faixa', {}).feito !== true) return []; try { const g = JSON.parse(localStorage.getItem('partida')); return g && Date.now() - g.em < 72e5 && Array.isArray(g.postos) ? g.postos.filter(p => p && typeof p.n === 'string' && noDono(p) === q).map(p => p.n).slice(0, 3) : []; } catch { return []; } };
// São 3 vagas por campeão, com a mesma regra da janela principal (Nucleo.vagas).
function itensFaixa(q, ideais) {
  const v = Nucleo.vagas(q, ideais, feitos(q));
  return el('div', { class: 'sobre' }, v.length ? el('div', {}, v.map(x => x.feito ? el('span', { class: 'ok', title: Nucleo.nomeItem(x.n) + ', já feito' }, icone(x.n)) : icone(x.n))) : null);
}
const marcaFeito = () => { const f = json('faixa', {}), on = f.feito === true; return el('div', { class: 'marcaf' }, pede(on ? 'Itens feitos na faixa: ligado' : 'Itens feitos na faixa: desligado', () => { gravar('faixa', JSON.stringify({ ...json('faixa', {}), feito: !on })); desenhar(); }, on ? 'forte' : ''), el('small', {}, on ? 'O item que você marcou como feito no app aparece com ✓ embaixo do campeão.' : 'Ligue para ver com ✓ o item que você marcou como feito no app. A Riot ainda não confirmou se isso pode no overlay.')); };
const nomeCurto = n => n.replace(' & Willump', '').replace('True Damage ', 'TD ');
function faixa(c) {
  const soItens = json('faixa', {}).time === false, itens = n => c.itens[n] || [];
  const us = c.fases.final.map(u => u.nome).filter(n => !soItens || itens(n).length || feitos(n).length).sort((a, b) => (b === c.carregador) - (a === c.carregador) || !!itens(b).length - !!itens(a).length || porNome.get(a).custo - porNome.get(b).custo);
  // As estrelas são o alvo da comp no guia, não o que está na partida.
  return el('div', { class: 'peoes' }, us.map(n => el('div', { class: 'peao' + (n === c.carregador ? ' chefe' : ''), style: '--c:' + cor(n), 'data-quem': n }, el('i', { class: 'est', title: c.tresEstrelas.includes(n) ? 'Objetivo da comp: 3 estrelas' : '' }, c.tresEstrelas.includes(n) ? '★★★' : ''),
    el('div', { class: 'foto', title: n }, retrato(n)), Nucleo.trava(n), itensFaixa(n, itens(n)), el('b', {}, nomeCurto(n)))));
}
function times(c) {
  const l = porNivel(c).filter(x => !x.sobra), maior = Math.max(...l.map(x => x.us.length));
  return el('div', { class: 'grade-nv', style: `--lin:${62 + maior * 44}px` }, l.map(x => el('div', { class: 'nivel' + (x.final ? ' fim' : '') }, el('div', { class: 'nv' }, el('b', {}, 'Nv ' + x.n), el('small', {}, x.final ? 'Final' : x.quando ? 'no ' + x.quando : ''), x.nossa ? el('em', { title: 'O guia não traz este nível. É sugestão nossa, entre uma fase e outra.' }, 'sugestão') : null),
    x.us.map(u => u.nome).sort((a, b) => porNome.get(a).custo - porNome.get(b).custo).map(n => el('div', { class: 'peao', style: '--c:' + cor(n), title: n }, el('div', { class: 'foto' }, retrato(n)), el('b', {}, nomeCurto(n)))))));
}
// As abas do guia dentro da faixa. O conteúdo é o mesmo do painel e é fixo por comp.
function gaveta(c) {
  if (!comp) comp = c;
  return el('div', { class: 'times' }, botoes(ABAS, abaFaixa, k => { abaFaixa = k; gravar('aba-faixa', k); }, 'abas'), el('div', { class: 'dentro g-' + abaFaixa }, ...P[abaFaixa]()));
}
// A faixa sempre preenche a janela: a escala vem da altura, e a largura que sobra vai para os campeões e os itens.
// O tamanho começa no escolhido em No jogo. Se a pessoa arrastar a borda, vale o tamanho que ela deixou.
// Com os times abertos, a fileira mantém a altura dela e a janela cresce para baixo.
let base = null, onde = null, trocou = 0, relogio = 0, lembrete = 0, visto = '', abertos = false, alto = 96, subiu = 0;
const ALTO = 96, assentar = () => { if (window.janela && modo !== 'icone' && Date.now() - trocou > 350) onde = { x: screenX, w: outerWidth }; };
// O aviso de mudança de tamanho às vezes não chega, então a conferência de tempo em tempo também ajusta.
setInterval(() => { if (modo === 'faixa' && visto !== innerWidth + 'x' + innerHeight) esticou(); assentar(); }, 400);
function caber() {
  const t = document.querySelector('.tira'), p = document.querySelector('.times,.cf'); if (!t || !base) return; visto = innerWidth + 'x' + innerHeight;
  const W = innerWidth - 4, H = p ? Math.min(alto, innerHeight - 4) : innerHeight - 4, z = Math.max(.3, Math.min(H / ALTO, W / base)), a = H / z, n = t.querySelectorAll('.peao').length || 1, sobra = (W / z - base) / n + 60;
  t.style.zoom = z; t.style.width = W / z + 'px'; t.style.height = a + 'px';
  const foto = a - 8 - 10 - 14, lm = Math.max(60, foto * 1.35), it = Math.max(17, Math.min((Math.min(sobra, lm) - 4) / 3, a * .26)); t.style.setProperty('--it', it + 'px'); t.style.setProperty('--lm', lm + 'px');
  if (p) { const y = Math.max(.75, Math.min(1.25, z)); p.style.zoom = y; p.style.width = W / y + 'px'; p.style.height = Math.max(0, innerHeight - 4 - H) / y + 'px'; }
}
function medir() {
  clearTimeout(relogio); const t = document.querySelector('.tira'); if (!t) return; t.style.cssText = 'zoom:1;width:max-content;height:' + ALTO + 'px'; base = Math.ceil(t.getBoundingClientRect().width); caber();
  if (window.janela) { assentar(); relogio = setTimeout(pedir, 90); }
}
// Cartão do campeão com a faixa fechada: a janela cresce para baixo. Perto do fim da tela ele abre em cima, e a fileira não sai do lugar.
Nucleo.ondeCartao = c => {
  const velho = document.querySelector('.cf'); if (!c) { if (velho) { velho.remove(); medir(); } return false; }
  if (modo !== 'faixa' || abertos || !window.janela) { velho?.remove(); return false; }
  const no = el('div', { class: 'cf' }, c); if (velho) { no.style.minHeight = velho.style.height; velho.replaceWith(no); } else $('mini').append(no);
  medir(); return true;
};
function pedir() {
  if (modo !== 'faixa') return;
  const f = json('faixa', {}), a = screen.availLeft, l = screen.availWidth, fundo = screen.availTop + screen.availHeight, z = Math.min(TAMANHO[f.tam] || 1, (l - 4) / base), w = Math.min(l, f.w || Math.ceil(base * z) + 4), o = onde || { x: screenX, w: outerWidth };
  let mais = 0, h = Math.min(screen.availHeight, f.h || Math.max(100, Math.ceil(ALTO * z) + 4)); alto = h - 4;
  const p = document.querySelector('.times,.cf'); if (p) { const y = Math.max(.75, Math.min(1.25, Math.min(alto / ALTO, (w - 4) / base))); p.style.zoom = y; p.style.width = (w - 4) / y + 'px'; p.style.height = 'auto'; mais = Math.min(Math.ceil(p.getBoundingClientRect().height), Math.round(460 * y)); h = Math.min(screen.availHeight, h + mais); }
  // perto do fim da tela, a janela sobe para os times caberem, e volta ao lugar quando fecha
  const x = Math.max(a, Math.min(a + l - w, o.x + o.w / 2 > a + l / 2 ? o.x + o.w - w : o.x)), cf = p?.className.includes('cf'), cima = cf && (subiu || screenY + h > fundo), falta = cima ? mais - subiu : p ? Math.max(0, screenY + h - fundo) : -subiu, y = screenY - falta; subiu = p ? subiu + falta : 0; trocou = Date.now(); if (cf) p.style.order = cima ? -1 : '';
  if (Math.abs(w - innerWidth) > 1 || Math.abs(h - innerHeight) > 1) window.resizeTo(w, h); if (Math.abs(x - screenX) > 1 || Math.abs(y - screenY) > 1) window.moveTo(x, y); onde = { x, w }; caber();
}
function esticou() {
  if (modo !== 'faixa') return; caber(); if (!window.janela || Date.now() - trocou < 600) return;
  clearTimeout(lembrete); lembrete = setTimeout(() => { if (modo === 'faixa') gravar('faixa', JSON.stringify({ ...json('faixa', {}), w: innerWidth, ...(abertos || document.querySelector('.cf') ? {} : { h: innerHeight }) })); }, 300);
}
addEventListener('resize', esticou);
addEventListener('storage', e => { if (modo === 'faixa' && (e.key === 'o-faixa' || e.key === 'partida' && json('faixa', {}).feito === true)) { const d = document.querySelector('.dentro')?.scrollTop; desenhar(); if (d) document.querySelector('.dentro').scrollTop = d; }; });
// Fechar tira o overlay da tela sem deixar o ícone. Pede um segundo clique, para não fechar no meio do jogo sem querer.
// Para o processo principal, é esconder com o ícone desligado. Depois a preferência da pessoa volta como estava.
function fechar(b) {
  const J = window.janela, volta = () => { b.classList.remove('certeza'); b.replaceChildren(el('i', { class: 'ic xis' }), 'Fechar'); }; volta(); b.title = 'Fechar o overlay. Para abrir de novo, use a janela principal ou Ctrl+Shift+O'; let t = 0;
  b.onclick = () => {
    clearTimeout(t); if (!b.classList.contains('certeza')) { b.classList.add('certeza'); b.lastChild.textContent = 'Fechar?'; t = setTimeout(volta, 2500); return; }
    volta(); if (!J) return; const icone = ler('icone', String(J.estadoApp?.icone !== false)) !== 'false'; J.preferir('icone', false); J.esconder(); if (icone) J.preferir('icone', true);
  };
  return b;
}
fechar($('fecha'));
// Ícone que fica na tela com o overlay escondido. Clique abre, arrastar muda de lugar, botão direito abre o menu.
function simbolo() {
  const b = el('button', { id: 'simbolo', title: 'Mostrar o overlay. Arraste para mudar de lugar.', 'aria-label': 'Mostrar o overlay' }), J = window.janela; let de = null, andou = false;
  b.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1l13 7.5v15L16 31 3 23.5v-15z" fill="#ff6b57"/><path d="M16 7l7.8 4.5v9L16 25l-7.8-4.5v-9z" fill="#140c33"/><path d="M16 11l4.3 2.5v5L16 21l-4.3-2.5v-5z" fill="#fff"/></svg>';
  b.onpointerdown = e => { if (e.button) return; de = [e.screenX, e.screenY]; andou = false; b.setPointerCapture(e.pointerId); J?.arrastar?.('pega'); };
  b.onpointermove = e => { if (!de) return; if (andou || Math.hypot(e.screenX - de[0], e.screenY - de[1]) > 4) { andou = true; J?.arrastar?.('move'); } };
  b.onpointerup = b.onpointercancel = () => { if (de && andou) J?.arrastar?.('solta'); de = null; };
  b.onclick = () => { if (!andou) J?.mostrar?.(true); andou = false; }; b.oncontextmenu = e => { e.preventDefault(); J?.menuIcone?.(); };
  return b;
}
function mini() {
  const c = comp || Nucleo.minha(T.comps[0]), r = retrato(c.carregador) || el('span', {}); r.className = 'rosto'; r.style.setProperty('--c', cor(c.carregador));
  const abrir = el('button', { class: 'solta', id: 'abrir', title: 'Abrir o painel', onclick: () => ir('painel') }, el('i', { class: 'ic' }), 'Abrir');
  const outro = modo === 'faixa' ? el('button', { class: 'solta', title: 'Recolher', onclick: () => ir('pilula') }, el('i', { class: 'ic mn' }), 'Pílula') : el('button', { class: 'solta', title: 'Faixa com os campeões', onclick: () => ir('faixa') }, el('i', { class: 'ic fx' }), 'Faixa'), some = el('button', { class: 'solta', title: 'Esconder (Ctrl+Shift+O)', onclick: () => window.janela?.esconder?.() }, el('i', { class: 'ic es' }), 'Esconder'), fim = fechar(el('button', { class: 'solta fecha' }));
  return modo === 'faixa' ? [el('div', { class: 'tira' }, el('span', { class: 'pegador', title: c.nome }), faixa(c), window.janela ? el('button', { class: 'solta vertimes', 'aria-expanded': abertos, title: abertos ? 'Fechar as abas do guia' : 'Abrir as abas do guia: times, itens, traits e mais', onclick: () => { abertos = !abertos; desenhar(); } }, el('i', { class: 'seta' }), 'Mais') : null, el('div', { class: 'nomes' }, abrir, outro, some, fim)), ...(abertos && window.janela ? [gaveta(c)] : [])] : [r, el('div', { class: 'nome' }, c.nome), el('div', { class: 'nomes' }, outro, some, abrir, fim)];
}
function desenhar() {
  const pequeno = modo === 'pilula' || modo === 'faixa' || modo === 'icone', rol = [...$('corpo').children].map(e => e.scrollTop), topo = $('corpo').scrollTop;
  document.body.dataset.modo = modo;
  document.querySelector('header').hidden = $('corpo').hidden = $('rodape').hidden = pequeno; $('mini').hidden = !pequeno;
  $('voltar').hidden = !comp || modo === 'ampliado'; $('ampliar').lastChild.textContent = modo === 'ampliado' ? 'Reduzir' : 'Ampliar';
  const dq = document.querySelector('.dentro'), rola = dq && dq.className.endsWith(abaFaixa) ? dq.scrollTop : 0, foco = document.activeElement?.id;
  if (pequeno) { $('mini').replaceChildren(...(modo === 'icone' ? [simbolo()] : mini())); medir(); if (rola) document.querySelector('.dentro')?.scrollTo(0, rola); if (foco === 'qe') $('qe')?.focus(); return; }
  $('corpo').replaceChildren(...conteudo()); $('corpo').scrollTop = topo; if (modo === 'ampliado') [...$('corpo').children].forEach((e, i) => e.scrollTop = rol[i] || 0);
}
function trocar(m) { if (m === modo) return; modo = m; trocou = Date.now(); desenhar(); avisar(); }
$('voltar').onclick = () => escolher(null);
document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir === 'ampliado' && modo === 'ampliado' ? 'painel' : b.dataset.ir));
const op = v => { document.body.style.setProperty('--op', v / 100); gravar('op', v); };
$('op').value = ler('op', 94); op($('op').value); $('op').oninput = e => op(e.target.value);
$('esconder').onclick = () => window.janela?.esconder?.(); $('guia').onclick = () => window.janela?.guia?.();
window.janela?.aoEscolher?.(id => { const c = T.comps.find(x => x.id === id); if (c && c.id !== comp?.id) escolher(c); });
window.janela?.aoTravar(v => document.body.classList.toggle('travado', v));
window.janela?.aoModo(trocar);
window.janela?.aoEstado(e => { estado = e; if (ajuda) desenhar(); });
window.janela?.aoVersao?.(v => { const b = $('nova'); b.textContent = 'Baixar ' + v; b.title = 'Saiu uma versão nova do app'; b.hidden = false; b.onclick = () => window.janela.baixar(); });
avisar(); desenhar();
}
