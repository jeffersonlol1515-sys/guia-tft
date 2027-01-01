{
const { T, el, cor, porNome, icone, retrato, tabuleiro, traits, itens, componentes, splash, loja, selo, trocas, nomeCondicao, textoAug, especiais, aprimoramentos, niveis, plano, FASES, AVISO } = Nucleo, $ = i => document.getElementById(i);
const ler = (k, p) => { try { return localStorage.getItem('o-' + k) ?? p; } catch { return p; } }, gravar = (k, v) => { try { v == null ? localStorage.removeItem('o-' + k) : localStorage.setItem('o-' + k, v); } catch {} };
const ABAS = { times: 'Times', inicio: 'Início rápido', unidades: 'Unidades', itens: 'Itens', traits: 'Traits', aprimoramentos: 'Aprimoramentos', componentes: 'Componentes', dicas: 'Dicas' }, ids = window.TFT_IDS || {};
const ESTADO = { indisponivel: 'Falta a liberação da Overwolf para receber os dados da loja.', esperando: 'Pronto. Abra o TFT.', ligado: 'Ligado. A loja está sendo marcada.', admin: 'O TFT está aberto como administrador. Abra o Guia TFT do mesmo jeito.', erro: 'A Overwolf não respondeu. Use o Planejador de Equipe por enquanto.' };
let comp = T.comps.find(c => c.id === ler('comp', window.janela?.inicial)) || null, aba = ABAS[ler('aba')] ? ler('aba') : 'inicio', abaFaixa = ABAS[ler('aba-faixa')] ? ler('aba-faixa') : 'times', fase = FASES[ler('fase')] ? ler('fase') : 'early', modo = 'painel', ajuda = false, copiou = true, estado = 'indisponivel', busca = '', estilo = '';
$('patch').textContent = `Set ${T.set} · ${T.patch}`;
const botoes = (o, atual, f, cls = '') => el('div', { class: 'tabs ' + cls }, Object.entries(o).map(([k, n]) => el('button', { class: 'tab', 'aria-pressed': k === atual, onclick: () => { f(k); desenhar(); } }, n)));
const avisar = () => window.janela?.comp(comp ? { id: comp.id, ids: comp.fases.final.map(u => ids[u.nome]).filter(Boolean), carregador: ids[comp.carregador] } : null);
const ir = m => { if (window.janela) window.janela.modo(m); else trocar(m); };
function escolher(c) { comp = c; ajuda = false; gravar('comp', c?.id); avisar(); desenhar(); if (modo === 'painel') $('corpo').scrollTop = 0; }
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
const ESTILOS = { 'Reroll': 'Reroll', 'Nível': 'Nível 8 e 9' };
function lista() {
  const caixa = el('div'), q = el('input', { id: 'q', type: 'search', placeholder: 'Comp ou campeão', 'aria-label': 'Comp ou campeão', value: busca });
  const s = el('select', { id: 'estilo', 'aria-label': 'Estilo' }, el('option', { value: '' }, 'Todo estilo'), Object.entries(ESTILOS).map(([v, n]) => el('option', { value: v }, n))); s.value = estilo;
  const upd = () => {
    busca = q.value; estilo = s.value;
    const r = T.comps.filter(c => c.estilo.startsWith(estilo) && limpo(c.nome + ' ' + c.fases.final.map(u => u.nome).join(' ')).includes(limpo(busca)));
    const faixa = c => c.condicao ? 'Condicionais' : c.tier ? 'Tier ' + c.tier : '';
    caixa.replaceChildren(...(r.length ? r.flatMap((c, i) => [!i && faixa(c) || i && faixa(c) !== faixa(r[i - 1]) ? el('h3', { class: 'faixa-tier' }, faixa(c)) : '', el('button', { class: 'cartaz', 'data-comp': c.id, 'aria-pressed': c === comp, style: '--s:' + splash(c), onclick: () => escolher(c) }, el('b', {}, selo(c.tier), c.nome), el('small', {}, c.condicao ? 'Com ' + nomeCondicao(c) : c.estilo),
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
const P = {
  times: () => { const us = comp.fases[fase], vs = comp.grupo ? T.comps.filter(c => c.grupo === comp.grupo) : []; return [
    ...(comp.condicao ? [el('p', { class: 'condicao' }, el('b', {}, 'Só com ' + nomeCondicao(comp)), comp.condicao.aprimoramento ? ' ' + textoAug(comp.condicao.aprimoramento) : '')] : []),
    ...(vs.length > 1 ? [el('select', { id: 'variacao', 'aria-label': 'Variação da comp', onchange: e => escolher(vs.find(c => c.id === e.target.value)) }, vs.map(c => el('option', { value: c.id, ...(c === comp ? { selected: '' } : {}) }, `${c.tier || ''} ${c.nome}`)))] : []), botoes(FASES, fase, k => { fase = k; gravar('fase', k); }, 'fases'), tabuleiro(us, null, comp), traits(us.map(u => u.nome)), ...(comp.midNosso && fase !== 'final' ? [el('p', { class: 'nota' }, fase === 'mid' ? 'Mid montado por nós com as peças do early e do final da fonte.' : 'Campeões da fonte, posição sugerida.')] : []), el('h3', {}, 'Time de cada nível'), times(comp)]; },
  inicio: () => [el('h3', {}, 'Time do começo'), tabuleiro(comp.fases.early, null, comp), el('h3', {}, 'Quando upar'), niveis(comp), ...essencial(comp)],
  unidades: () => [unidades(comp), el('h3', {}, 'Campeões para comprar'), loja(comp), ...(comp.flex?.length ? [el('h3', {}, 'Peças que você pode trocar'), trocas(comp)] : []), ...desbloqueios()],
  itens: () => { const t = Nucleo.comArtefato(comp); return [itens(comp), ...(t.length ? [el('h3', {}, 'Com artefato, complete assim'), ...t, el('p', { class: 'aviso' }, 'Artefatos da fonte. Os outros dois são os primeiros itens da comp, sugestão nossa.')] : []), ...(comp.especiais ? [el('h3', {}, 'Se você tiver um destes'), especiais(comp)] : []), fonte()]; },
  aprimoramentos: () => [el('p', { class: 'nota' }, 'Os que combinam com esta comp, do melhor tier para o pior.'), aprimoramentos(comp), fonte()],
  componentes: () => [el('p', { class: 'nota' }, 'O que cada componente vira nesta comp. Em branco, item principal. Apagado, alternativa.'), componentes(comp)],
  traits: () => [el('p', { class: 'nota' }, 'As traits do time final e quem entra em cada uma.'), sinergias(comp)],
  dicas: () => [el('h3', {}, 'Plano de jogo'), plano(comp), el('h3', {}, 'Posicionamento final'), ...(modo === 'faixa' ? [tabuleiro(comp.fases.final, null, comp)] : []), el('p', {}, comp.posicionamento), ...desbloqueios(), el('p', { class: 'aviso' }, AVISO)]
};
const desbloqueios = () => comp.desbloqueios.length ? [el('h3', {}, 'Desbloqueios'), ...comp.desbloqueios.map(d => el('p', {}, d))] : [];
const fonte = () => T.tiers ? el('p', { class: 'aviso' }, `Tiers: opinião de ${T.tiers.fontes.principal.nome}, patch ${T.tiers.patch}. Não são estatística.`) : '';
const abas = o => botoes(o, o[aba] ? aba : 'itens', k => { aba = k; gravar('aba', k); $('corpo').scrollTop = 0; }, 'abas');
function conteudo() {
  if (modo === 'ampliado') {
    const c = comp || (comp = T.comps[0]), { times: _, ...resto } = ABAS;
    return [lista(), el('div', {}, heroi(), ajuda ? passos() : '', ...P.times()), el('div', {}, abas(resto), ...P[resto[aba] ? aba : 'itens']())];
  }
  return comp ? [heroi(), ajuda ? passos() : '', abas(ABAS), ...P[aba]()] : [lista(), el('p', { class: 'aviso' }, AVISO)];
}
// Faixa: quem leva item vem primeiro, com o carregador na frente e os itens embaixo. Quem só completa o time fica pequeno, ou some.
// Os itens são sempre os ideais do guia. Não mudam com o que foi marcado em Montar itens.
const TAMANHO = { p: .85, m: 1, g: 1.3 }, json = (k, p) => { try { return JSON.parse(ler(k)) ?? p; } catch { return p; } };
// Itens que a pessoa já marcou como feitos no app. Vem desligado e liga em Ajustes. Só mostra o que está feito: os itens do guia e a ordem não mudam,
// e os componentes marcados e as sugestões do app não entram aqui.
const feitos = q => { if (json('faixa', {}).feito !== true) return []; try { const g = JSON.parse(localStorage.getItem('partida')); return g && Date.now() - g.em < 72e5 && Array.isArray(g.postos) ? g.postos.filter(p => p?.q === q && typeof p.n === 'string').map(p => p.n).slice(0, 3) : []; } catch { return []; } };
function itensFaixa(q, ideais) {
  const f = feitos(q), ok = n => el('span', { class: 'ok', title: Nucleo.nomeItem(n) + ', já feito' }, icone(n)), certos = ideais.map(n => { const i = f.findIndex(x => x === n || x === 'Radiant ' + n); return i < 0 ? icone(n) : ok(f.splice(i, 1)[0]); });
  return el('div', { class: 'sobre' }, f.length ? el('div', { class: 'extra' }, f.map(ok)) : null, certos.length ? el('div', {}, certos) : null);
}
const nomeCurto = n => n.replace(' & Willump', '').replace('True Damage ', 'TD ');
function faixa(c) {
  const soItens = json('faixa', {}).time === false, itens = n => c.itens[n] || [];
  const us = c.fases.final.map(u => u.nome).filter(n => !soItens || itens(n).length || feitos(n).length).sort((a, b) => (b === c.carregador) - (a === c.carregador) || !!itens(b).length - !!itens(a).length || porNome.get(a).custo - porNome.get(b).custo);
  // As estrelas são o alvo da comp no guia, não o que está na partida.
  return el('div', { class: 'peoes' }, us.map(n => el('div', { class: 'peao' + (n === c.carregador ? ' chefe' : ''), style: '--c:' + cor(n), 'data-quem': n }, el('i', { class: 'est', title: c.tresEstrelas.includes(n) ? 'Objetivo da comp: 3 estrelas' : '' }, c.tresEstrelas.includes(n) ? '★★★' : ''),
    el('div', { class: 'foto', title: n }, retrato(n)), itensFaixa(n, itens(n)), el('b', {}, nomeCurto(n)))));
}
// Time de cada nível. O guia traz o early (4), o mid (6) e o final. Os níveis do meio são sugestão nossa: quem já está no time fica, depois entra quem leva item, depois o mais barato.
function porNivel(c) {
  const f = k => c.fases[k].map(u => u.nome), early = f('early'), mid = f('mid'), fim = f('final'), custo = n => porNome.get(n).custo, leva = n => !!c.itens[n]?.length;
  const parte = (alvo, antes, q) => [...alvo].sort((a, b) => antes.includes(b) - antes.includes(a) || leva(b) - leva(a) || custo(a) - custo(b)).slice(0, q), l = [{ n: early.length, quem: early }];
  for (let n = early.length + 1; n < mid.length; n++) l.push({ n, quem: parte(mid, l.at(-1).quem, n), nossa: true });
  l.push({ n: mid.length, quem: mid });
  for (let n = mid.length + 1; n < fim.length; n++) l.push({ n, quem: parte(fim, l.at(-1).quem, n), nossa: true });
  l.push({ n: fim.length, quem: fim, final: true }); return l;
}
function times(c) {
  const l = porNivel(c), maior = Math.max(...l.map(x => x.quem.length));
  return el('div', { class: 'grade-nv', style: `--lin:${62 + maior * 44}px` }, l.map(x => el('div', { class: 'nivel' + (x.final ? ' fim' : '') }, el('div', { class: 'nv' }, el('b', {}, 'Nv ' + x.n), el('small', {}, x.final ? 'Final' : c.niveis[x.n] ? 'no ' + c.niveis[x.n] : ''), x.nossa ? el('em', { title: 'O guia não traz este nível. É sugestão nossa, entre uma fase e outra.' }, 'sugestão') : null),
    [...x.quem].sort((a, b) => porNome.get(a).custo - porNome.get(b).custo).map(n => el('div', { class: 'peao', style: '--c:' + cor(n), title: n }, el('div', { class: 'foto' }, retrato(n)), el('b', {}, nomeCurto(n)))))));
}
// As abas do guia dentro da faixa. O conteúdo é o mesmo do painel e é fixo por comp.
function gaveta(c) {
  if (!comp) comp = c;
  return el('div', { class: 'times' }, botoes(ABAS, abaFaixa, k => { abaFaixa = k; gravar('aba-faixa', k); }, 'abas'), el('div', { class: 'dentro g-' + abaFaixa }, ...(abaFaixa === 'times' ? [times(c)] : P[abaFaixa]())));
}
// A faixa sempre preenche a janela: a escala vem da altura, e a largura que sobra vai para os campeões e os itens.
// O tamanho começa no escolhido em No jogo. Se a pessoa arrastar a borda, vale o tamanho que ela deixou.
// Com os times abertos, a fileira mantém a altura dela e a janela cresce para baixo.
let base = null, onde = null, trocou = 0, relogio = 0, lembrete = 0, visto = '', abertos = false, alto = 96, subiu = 0;
const ALTO = 96, assentar = () => { if (window.janela && modo !== 'icone' && Date.now() - trocou > 350) onde = { x: screenX, w: outerWidth }; };
// O aviso de mudança de tamanho às vezes não chega, então a conferência de tempo em tempo também ajusta.
setInterval(() => { if (modo === 'faixa' && visto !== innerWidth + 'x' + innerHeight) esticou(); assentar(); }, 400);
function caber() {
  const t = document.querySelector('.tira'), p = document.querySelector('.times'); if (!t || !base) return; visto = innerWidth + 'x' + innerHeight;
  const W = innerWidth - 4, H = p ? Math.min(alto, innerHeight - 4) : innerHeight - 4, z = Math.max(.3, Math.min(H / ALTO, W / base)), a = H / z, n = t.querySelectorAll('.peao').length || 1, sobra = (W / z - base) / n + 60;
  t.style.zoom = z; t.style.width = W / z + 'px'; t.style.height = a + 'px';
  const foto = a - 8 - 10 - 14, lm = Math.max(60, foto * 1.35), it = Math.max(17, Math.min((Math.min(sobra, lm) - 4) / 3, a * .26)); t.style.setProperty('--it', it + 'px'); t.style.setProperty('--lm', lm + 'px');
  if (p) { const y = Math.max(.75, Math.min(1.25, z)); p.style.zoom = y; p.style.width = W / y + 'px'; p.style.height = Math.max(0, innerHeight - 4 - H) / y + 'px'; }
}
function medir() {
  clearTimeout(relogio); const t = document.querySelector('.tira'); if (!t) return; t.style.cssText = 'zoom:1;width:max-content;height:' + ALTO + 'px'; base = Math.ceil(t.getBoundingClientRect().width); caber();
  if (window.janela) { assentar(); relogio = setTimeout(pedir, 90); }
}
function pedir() {
  if (modo !== 'faixa') return;
  const f = json('faixa', {}), a = screen.availLeft, l = screen.availWidth, fundo = screen.availTop + screen.availHeight, z = Math.min(TAMANHO[f.tam] || 1, (l - 4) / base), w = Math.min(l, f.w || Math.ceil(base * z) + 4), o = onde || { x: screenX, w: outerWidth };
  let h = Math.min(screen.availHeight, f.h || Math.max(100, Math.ceil(ALTO * z) + 4)); alto = h - 4;
  const p = document.querySelector('.times'); if (p) { const y = Math.max(.75, Math.min(1.25, Math.min(alto / ALTO, (w - 4) / base))); p.style.zoom = y; p.style.width = (w - 4) / y + 'px'; p.style.height = 'auto'; h = Math.min(screen.availHeight, h + Math.min(Math.ceil(p.getBoundingClientRect().height), Math.round(460 * y))); }
  // perto do fim da tela, a janela sobe para os times caberem, e volta ao lugar quando fecha
  const x = Math.max(a, Math.min(a + l - w, o.x + o.w / 2 > a + l / 2 ? o.x + o.w - w : o.x)), falta = p ? Math.max(0, screenY + h - fundo) : -subiu, y = screenY - falta; subiu = p ? subiu + falta : 0; trocou = Date.now();
  if (Math.abs(w - innerWidth) > 1 || Math.abs(h - innerHeight) > 1) window.resizeTo(w, h); if (Math.abs(x - screenX) > 1 || Math.abs(y - screenY) > 1) window.moveTo(x, y); onde = { x, w }; caber();
}
function esticou() {
  if (modo !== 'faixa') return; caber(); if (!window.janela || Date.now() - trocou < 600) return;
  clearTimeout(lembrete); lembrete = setTimeout(() => { if (modo === 'faixa') gravar('faixa', JSON.stringify({ ...json('faixa', {}), w: innerWidth, ...(abertos ? {} : { h: innerHeight }) })); }, 300);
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
  const c = comp || T.comps[0], r = retrato(c.carregador) || el('span', {}); r.className = 'rosto'; r.style.setProperty('--c', cor(c.carregador));
  const abrir = el('button', { class: 'solta', id: 'abrir', title: 'Abrir o painel', onclick: () => ir('painel') }, el('i', { class: 'ic' }), 'Abrir');
  const outro = modo === 'faixa' ? el('button', { class: 'solta', title: 'Recolher', onclick: () => ir('pilula') }, el('i', { class: 'ic mn' }), 'Pílula') : el('button', { class: 'solta', title: 'Faixa com os campeões', onclick: () => ir('faixa') }, el('i', { class: 'ic fx' }), 'Faixa'), some = el('button', { class: 'solta', title: 'Esconder (Ctrl+Shift+O)', onclick: () => window.janela?.esconder?.() }, el('i', { class: 'ic es' }), 'Esconder'), fim = fechar(el('button', { class: 'solta fecha' }));
  return modo === 'faixa' ? [el('div', { class: 'tira' }, el('span', { class: 'pegador', title: c.nome }), faixa(c), window.janela ? el('button', { class: 'solta vertimes', 'aria-expanded': abertos, title: abertos ? 'Fechar as abas do guia' : 'Abrir as abas do guia: times, itens, traits e mais', onclick: () => { abertos = !abertos; desenhar(); } }, el('i', { class: 'seta' }), 'Mais') : null, el('div', { class: 'nomes' }, abrir, outro, some, fim)), ...(abertos && window.janela ? [gaveta(c)] : [])] : [r, el('div', { class: 'nome' }, c.nome), el('div', { class: 'nomes' }, outro, some, abrir, fim)];
}
function desenhar() {
  const pequeno = modo === 'pilula' || modo === 'faixa' || modo === 'icone', rol = [...$('corpo').children].map(e => e.scrollTop), topo = $('corpo').scrollTop;
  document.body.dataset.modo = modo;
  document.querySelector('header').hidden = $('corpo').hidden = $('rodape').hidden = pequeno; $('mini').hidden = !pequeno;
  $('voltar').hidden = !comp || modo === 'ampliado'; $('ampliar').lastChild.textContent = modo === 'ampliado' ? 'Reduzir' : 'Ampliar';
  if (pequeno) return $('mini').replaceChildren(...(modo === 'icone' ? [simbolo()] : mini())), medir();
  $('corpo').replaceChildren(...conteudo()); $('corpo').scrollTop = topo; if (modo === 'ampliado') [...$('corpo').children].forEach((e, i) => e.scrollTop = rol[i] || 0);
}
function trocar(m) { if (m === modo) return; modo = m; trocou = Date.now(); desenhar(); avisar(); }
$('voltar').onclick = () => escolher(null);
document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir === 'ampliado' && modo === 'ampliado' ? 'painel' : b.dataset.ir));
const op = v => { document.body.style.setProperty('--op', v / 100); gravar('op', v); };
$('op').value = ler('op', 94); op($('op').value); $('op').oninput = e => op(e.target.value);
$('esconder').onclick = () => window.janela?.esconder?.(); $('guia').onclick = () => window.janela?.guia?.();
window.janela?.aoEscolher?.(id => { const c = T.comps.find(x => x.id === id); if (c && c !== comp) escolher(c); });
window.janela?.aoTravar(v => document.body.classList.toggle('travado', v));
window.janela?.aoModo(trocar);
window.janela?.aoEstado(e => { estado = e; if (ajuda) desenhar(); });
window.janela?.aoVersao?.(v => { const b = $('nova'); b.textContent = 'Baixar ' + v; b.title = 'Saiu uma versão nova do app'; b.hidden = false; b.onclick = () => window.janela.baixar(); });
avisar(); desenhar();
}
