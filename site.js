{
const { T, el, cor, porNome, tabuleiro, traits, itens, icone, dica, componentes, arte, icTrait, splash, loja, retrato, selo, especiais, aprimoramentos, niveis, plano, item, nomeItem, nomeTrait, FASES, AVISO } = Nucleo, $ = i => document.getElementById(i);
const PAG = { comps: 'Comps', tiers: 'Tiers', aprimoramentos: 'Aprimoramentos', campeoes: 'Campeões', itens: 'Itens & Emblemas', traits: 'Traits', montador: 'Planejador', ideia: 'Próxima versão', baixar: 'Baixar' };
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ''), slug = s => limpo(s).replace(/ +/g, '-');
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const band = (...f) => el('section', { class: 'band' }, f), claro = (...f) => el('section', { class: 'band claro' }, f);
const rosto = n => { const r = retrato(n) || el('span', {}, n); r.style.setProperty('--c', cor(n)); r.title = n; return r; };
const usa = n => T.comps.filter(c => c.fases.final.some(u => u.nome === n));
const vazio = t => el('p', { class: 'nota' }, t);
// Arte oficial do set, um arquivo por campeão (scripts/buscar-arte.py). Se faltar, entra a arte menor do Data Dragon.
const foto = n => `${window.RAIZ_SITE || ''}arte/${slug(n)}.webp`, artes = c => `url("${foto(c.carregador)}")${arte(c.carregador) ? ',' + splash(c) : ''}`;
const pintura = (n, p) => el('img', { 'data-heroi': n, src: foto(n), onerror: e => { if (!e.target.src.endsWith(arte(n))) e.target.src = arte(n); }, ...p });
const fortes = c => Nucleo.calcularTraits(c.fases.final.map(u => u.nome)).filter(t => t.ativo && T.traits[t.nome]).slice(0, 3);
const cartaz = c => el('a', { class: 'cartaz', href: '#comps-' + c.id, style: `--s:${artes(c)};--c:${cor(c.carregador)};${luzes(c.id)}` }, selo(c.tier), el('b', {}, c.nome), el('small', {}, c.estilo), el('div', { class: 'forca' }, fortes(c).map(t => el('span', {}, icTrait(t.nome), `${t.total} ${nomeTrait(t.nome)}`))), el('div', { class: 'rostos' }, c.fases.final.map(u => rosto(u.nome))));
const pessoa = c => el('a', { class: 'pessoa', href: '#campeoes-' + slug(c.nome), style: '--c:' + cor(c.nome) }, pintura(c.nome, { alt: '', loading: 'lazy' }), el('i', {}, c.custo), el('div', {}, el('b', {}, c.nome), c.traits.map(t => el('small', {}, icTrait(t), nomeTrait(t)))));
const opcoes = (id, nome, l) => el('select', { id, 'aria-label': nome }, l.map(([v, n]) => el('option', { value: v }, n)));
const todasTraits = [...new Set(T.campeoes.flatMap(c => c.traits))].sort((a, b) => nomeTrait(a).localeCompare(nomeTrait(b)));
// Três luzes por comp e por página. O CSS tira delas todas as cores do site.
const LUZ = { 'qiyana-evelynn': '#00a9b8 #a04bff #ff4f9e', 'jax-seraphine': '#5a3ae0 #ffb81f #8a5cff', 'draven-kaisa': '#d98a12 #1fae5a #ff6a2b', 'kayle-jazz': '#e23a1e #ffae3a #c2274f', 'vayne-graves': '#c81e5c #18b9b4 #7a35ff', 'aurora-locke': '#6a45e8 #ff6fae #ffb07a',
  'ahri-jazz': '#d1453f #ff4fc4 #8a35e0', 'mordekaiser-pentakill': '#d62a1c #ffae2e #8f1d3a', 'ashe-lulu': '#1a8fe0 #ffd02e #3fd0e8', 'jinx-jazz': '#e04fb0 #22b4f0 #9a5cff', 'vladimir-classical': '#2a4fe8 #e89a2a #7a3cff', 'slayers': '#f03a1c #ffae1e #d81f5a',
  aprimoramentos: '#8a3cff #ffb52e #2fb8ff', comps: '#6f35ff #ff3fa4 #ff8a2b', campeoes: '#2450ff #00c2e0 #b23cff', tiers: '#e0304e #ffab2e #7a35ff', itens: '#c8401a #ffb01f #e0267a', traits: '#0a8f8a #5b3cff #2fd06a', montador: '#4038f0 #00c4e8 #e63cc0', simulacao: '#8a34e8 #ff7038 #2f8cff', baixar: '#1466ff #19d3b0 #8a3cff' };
Object.assign(LUZ, { ...window.LUZES, ...LUZ });
const luzes = k => { const [a, b, d] = (LUZ[k] || LUZ.comps).split(' '); return `--a:${a};--b:${b};--d:${d}`; }, ilumina = k => { document.body.style.cssText = luzes(k); };
let nv = 0, sair = null;
$('legal').textContent = AVISO;
$('links').append(...[['about', 'About (English)'], ['termos', 'Termos de uso'], ['privacidade', 'Privacidade']].map(([k, n]) => el('a', { href: '#' + k }, n)));
if (window.GUIA_APP?.publico) delete PAG.ideia;
let extra = null; // páginas e botões a mais, de app/app.js. No site, extra.web é verdadeiro

const chips = (nome, l) => { const g = el('div', { class: 'chips', role: 'group', 'aria-label': nome }, l.map(([v, n], i) => el('button', { class: 'tab', 'aria-pressed': !i, onclick: e => { g.value = v; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); g.dispatchEvent(new Event('input')); } }, n))); g.value = ''; return g; };
function filtravel(filtros, grade, lista, desenha, nada) {
  const upd = () => { const r = lista(); grade.replaceChildren(...(r.length ? r.map(desenha) : [vazio(nada)])); };
  filtros.forEach(f => f.addEventListener('input', upd)); upd();
  return [el('div', { class: 'filtros' }, filtros), grade];
}
const mapa = MapaComps({ limpo });
// Palco da capa: a comp em pé sobre o tabuleiro, trocando sozinha até a pessoa escolher uma.
const PALCO = T.comps.filter(c => !c.condicao).slice(0, 14);
function palco3d() {
  const nome = el('a', { class: 'qual' }), chao = el('div', { class: 'chao' }), cena = el('div', { class: 'holo' }, chao), fundo = el('div', { class: 'telao', 'aria-hidden': 'true' }), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pos = (l, c) => `left:${((c - 1 + (l % 2 ? 0 : .5)) / 7.5 * 100).toFixed(2)}%;top:${((l - 1) * 25).toFixed(2)}%`;
  for (let l = 1; l <= 4; l++) for (let c = 1; c <= 7; c++) chao.append(el('i', { class: 'hex', style: pos(l, c) }));
  const fila = el('div', { class: 'setlist', role: 'group', 'aria-label': 'Comp no palco' }, PALCO.map((c, i) => el('button', { title: c.nome, 'aria-label': c.nome, style: '--c:' + cor(c.carregador), onclick: () => { clearInterval(tempo); mostra(i); } }, retrato(c.carregador))));
  let k = 0, tempo = 0;
  function mostra(i) {
    k = i; const c = PALCO[i]; fundo.style.backgroundImage = artes(c); ilumina(c.id);
    chao.querySelectorAll('.pe').forEach(x => x.remove());
    c.fases.final.forEach((u, j) => chao.append(el('div', { class: 'pe' + (u.nome === c.carregador ? ' astro' : ''), style: `${pos(u.linha, u.coluna)};--c:${cor(u.nome)};--i:${j}` }, el('i', { class: 'hex' }), el('span', {}, retrato(u.nome)))));
    nome.href = '#comps-' + c.id; nome.replaceChildren(el('b', {}, c.nome), el('small', {}, c.estilo), el('em', {}, 'Abrir comp'));
    fila.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }
  mostra(Math.max(0, PALCO.findIndex(c => c.id === 'ahri-jazz')));
  if (!calmo) tempo = setInterval(() => { if (!document.hidden && !cena.matches(':hover')) mostra((k + 1) % PALCO.length); }, 6000);
  const gira = e => { if (!calmo && e.pointerType === 'mouse') cena.style.setProperty('--giro', ((e.clientX / innerWidth - .5) * 14).toFixed(1) + 'deg'); };
  addEventListener('pointermove', gira); sair = () => { clearInterval(tempo); removeEventListener('pointermove', gira); };
  return { fundo, cena: el('div', { class: 'show' }, cena, nome), fila };
}
const porta = (k, comp, t, d) => { const c = T.comps.find(x => x.id === comp) || T.comps[0]; return el('a', { class: 'porta', href: '#' + k, style: luzes(c.id) + ';--s:' + artes(c) }, el('h2', {}, t), el('p', {}, d)); };
function inicio() {
  const p = palco3d();
  return [el('section', { class: 'capa' }, p.fundo, el('div', { class: 'capa2' }, el('div', { class: 'fala' }, el('p', { class: 'patch' }, `Set ${T.set}, patch ${T.patch}`), el('h1', {}, T.nomeSet), el('p', {}, `${T.comps.length} comps do early ao final, com posicionamento, itens e plano de nível.`), el('div', { class: 'botoes' }, el('a', { class: 'marcar', href: '#comps' }, 'Ver as comps'), el('a', { class: 'acao', href: '#pecas' }, 'Montar itens'), el('a', { class: 'acao', href: '#achar' }, 'Achar comp'))), p.cena), p.fila),
    band(el('h2', {}, 'Escolha uma comp'), ...mapa()),
    claro(el('div', { class: 'portas' }, porta('pecas', 'kayle-jazz', 'Montar itens', 'Marque os componentes que você tem, veja o que dá para fazer e o tier de cada item em cada campeão.'), porta('achar', 'aurora-locke', 'Achar comp', 'Parta de um aprimoramento, artefato, emblema, item ou campeão e veja as comps que aproveitam.'),
      porta('montador', 'qiyana-evelynn', 'Planejador', 'Arraste campeões e itens, veja as traits ligarem e copie o time para o TFT.'), porta('baixar', 'jax-seraphine', 'App para Windows', 'O mesmo guia no seu computador e por cima do jogo.' + (window.GUIA_APP?.download ? '' : ' O download abre depois da análise da Riot.'))))];
}

// A última comp aberta fica guardada: o menu Comps volta nela, e o botão Voltar leva de onde a pessoa veio ou para a lista.
let ultima = ler('ultima', ''), volta = '#comps', paginaAntes = '', peloMenu = false;
const menuComps = pag => pag !== 'comps' && T.comps.some(c => c.id === ultima) ? { href: '#comps-' + ultima, onclick: () => { peloMenu = true; } } : { href: '#comps' };
const voltar = h => el('div', { class: 'volta' }, el('a', { class: 'acao', href: h }, '← Voltar'));
function comps(id) {
  const c = T.comps.find(x => x.id === id); if (!c) return [band(el('h1', { style: 'margin-bottom:22px' }, `Comps do patch ${T.patch}`), ...mapa())];
  const nivel1 = Nucleo.noNivel(c, nv), us = nivel1.us, irmas = c.grupo ? T.comps.filter(x => x.grupo === c.grupo) : [c], ajuda = vazio('O botão copia o código da comp. No TFT, abra o Planejador de Equipe, cole a equipe e ligue os lembretes na partida.');
  return [el('section', { class: 'band heroi', style: '--s:' + artes(c) }, voltar(volta), el('h1', {}, selo(c.tier), c.nome), el('p', {}, `${c.estilo}. ${c.resumo}`), el('div', { class: 'botoes' },
      el('button', { class: 'marcar', id: 'marcar', onclick: e => copiar(c.codigo, e.currentTarget, ajuda, 'Código copiado') }, 'Marcar na loja'),
      el('button', { class: 'acao', onclick: () => { salvar(daComp(c, us, nivel1.final)); location.hash = 'montador'; } }, 'Abrir no planejador'), ...(extra?.botoes(c) || []))),
    ...(Nucleo.liberar(c).length || extra?.especiais ? [band(el('div', { class: 'p-alto' }, Nucleo.liberar(c).length ? el('div', {}, el('h2', {}, 'Campeões para liberar'), Nucleo.quemLiberar(c)) : null, extra?.especiais?.(c)))] : []),
    ...(extra?.resumo?.(c) || []),
    ...(c.condicao ? [claro(el('div', { class: 'muda' }, c.condicao.aprimoramento ? el('img', { src: Nucleo.iconeAug(c.condicao.aprimoramento), alt: '' }) : null, el('div', {}, el('h2', {}, c.condicao.aprimoramento ? `Jogue só com o aprimoramento “${Nucleo.nomeCondicao(c)}”` : 'Jogue só se tiver ' + Nucleo.nomeCondicao(c)), el('p', {}, c.condicao.aprimoramento ? Nucleo.textoAug(c.condicao.aprimoramento) : ''), c.condicao.aprimoramento ? el('p', { class: 'nota' }, 'O tabuleiro e os itens abaixo já são os da comp com esse aprimoramento.') : null)))] : []),
    ...(irmas.length > 1 ? [band(el('h2', {}, 'Variações desta comp'), el('nav', { class: 'vizinhas' }, irmas.map(x => el('a', { href: '#comps-' + x.id, ...(x === c ? { 'aria-current': 'page' } : {}) }, selo(x.tier), ' ' + x.nome)))) ] : []),
    band(el('div', { class: 'dupla' }, el('div', { class: 'palco' }, ...Nucleo.mapa(c, nv, n => { nv = n; desenhar(); }), traits(us.map(u => u.nome))),
      el('div', {}, el('h2', {}, 'Campeões para comprar'), loja(c), ajuda, ...(c.semCodigo?.length ? [vazio(`O código vai sem ${c.semCodigo.join(' e ')}, que ainda não tem número conhecido no TFT.`)] : []), ...(c.flex?.length ? [el('h2', { style: 'margin-top:26px' }, 'Peças que você pode trocar'), Nucleo.trocas(c)] : []), el('h2', { style: 'margin-top:26px' }, 'Posicionamento'), el('p', {}, c.posicionamento), vazio('O tabuleiro final segue as casas do guia consultado. ' + (c.midNosso ? 'A fonte dá os campeões do early, mas não o mid: o mid é montagem nossa, com as peças que ligam mais traits. Nos dois, a posição é sugestão.' : 'No early e no mid, a coluna é uma sugestão.'))))),
    claro(el('div', { class: 'trio' }, el('div', {}, el('h2', {}, 'Plano de jogo'), plano(c)), el('div', {}, el('h2', {}, 'Quando subir de nível'), niveis(c)))),
    band(el('h2', {}, 'Itens principais e alternativas'), itens(c)),
    ...(c.especiais ? [claro(el('h2', {}, 'Se você tiver um artefato, radiante ou emblema'), especiais(c), fonteTier())] : []),
    ...(c.aprimoramentos ? [band(el('h2', {}, 'Aprimoramentos para esta comp'), aprimoramentos(c), fonteTier(), el('p', {}, el('a', { href: '#aprimoramentos' }, 'Ver todos os aprimoramentos por tier')))] : []),
    band(el('h2', {}, 'O que cada componente vira nesta comp'), vazio('Em branco, item principal. Apagado, alternativa.'), componentes(c)),
    claro(el('h3', {}, 'Outras comps'), el('nav', { class: 'vizinhas' }, T.comps.filter(x => x === c || !x.condicao === !c.condicao).map(x => el('a', { href: '#comps-' + x.id, ...(x === c ? { 'aria-current': 'page' } : {}) }, x.nome))), el('p', { class: 'nota' }, 'Fontes: ', ...c.fontes.flatMap((f, i) => [i ? ', ' : '', el('a', { href: f, target: '_blank', rel: 'noopener' }, new URL(f).hostname)])))];
}
const tiersPag = PaginaTiers({ band, claro, mapa, limpo, dia: d => dia(d) }), tiers = a => tiersPag.pagina(a), aprimoramentosPag = a => tiersPag.aprimoramentos(a), especiaisPag = PaginaEspeciais({ band, claro, limpo, slug, rosto, fonte: tiersPag.fonte }), fonteTier = () => T.tiers ? tiersPag.fonte() : null;
function campeoes(id) {
  const c = T.campeoes.find(x => slug(x.nome) === id);
  if (c) {
    const l = usa(c.nome), it = [...new Set(l.flatMap(x => [...(x.itens[c.nome] || []), ...(x.alternativas[c.nome] || [])]))];
    return [claro(voltar('#campeoes'), el('div', { class: 'perfil', 'data-semcartao': 'sempre', style: '--c:' + cor(c.nome) }, pintura(c.nome, { alt: c.nome }), el('div', {}, el('h1', {}, c.nome), el('p', {}, `Custo ${c.custo}`), traits([c.nome]), it.length ? el('div', {}, el('h3', { style: 'margin-top:20px' }, 'Itens usados nas comps'), el('div', { class: 'bolsa' }, it.map(icone))) : null, ...[['artefatos', 'Artefatos bons nele'], ['radiantes', 'Radiantes bons nele']].map(([g, t]) => { const r = [...new Set(l.flatMap(x => x.especiais?.[c.nome]?.[g] || []))]; return r.length ? el('div', {}, el('h3', { style: 'margin-top:20px' }, t), el('div', { class: 'bolsa' }, r.map(Nucleo.comSelo))) : null; })))),
      band(el('h2', {}, 'O que faz'), el('div', { class: 'heroi-ficha heroi-pagina', style: '--c:' + cor(c.nome) }, el('div', {}, Nucleo.fazHeroi(c.nome), Nucleo.habilidade(c.nome)), el('div', {}, Nucleo.atributosHeroi(c.nome), Nucleo.comoLiberar(c.nome) ? el('p', { class: 'h-libera' }, el('b', {}, 'Precisa liberar. '), Nucleo.comoLiberar(c.nome)) : null))),
      claro(el('h2', {}, l.length ? `Comps com ${c.nome}` : `Nenhuma comp do guia usa ${c.nome}`), el('div', { class: 'cartazes' }, l.map(cartaz))),
      band(el('h2', {}, 'Quem divide traits'), el('div', { class: 'gente' }, T.campeoes.filter(x => x !== c && x.traits.some(t => T.traits[t] && c.traits.includes(t))).map(pessoa)))];
  }
  const q = el('input', { type: 'search', placeholder: 'Nome', 'aria-label': 'Nome', id: 'q' }), cu = opcoes('custo', 'Custo', [['', 'Todo custo'], ...[1, 2, 3, 4, 5, 7].map(n => [n, 'Custo ' + n])]), t = opcoes('trait', 'Trait', [['', 'Toda trait'], ...todasTraits.map(x => [x, nomeTrait(x)])]);
  // O espaço ao lado mostra o campeão em que o mouse está, e fica nele quando o mouse sai.
  const fixo = el('aside', { class: 'heroi-fixo', 'aria-label': 'O que o campeão faz' }), grade = el('div', { class: 'gente', 'data-semcartao': '' }), ver = n => {
    fixo.style.setProperty('--c', cor(n)); fixo.replaceChildren(Nucleo.ficha(n, true), el('a', { class: 'acao', style: 'margin-top:16px', href: '#campeoes-' + slug(n) }, 'Ver itens e comps')); fixo.scrollTop = 0; grade.querySelector('.olhando')?.classList.remove('olhando'); grade.querySelector(`[data-heroi="${CSS.escape(n)}"]`)?.closest('.pessoa').classList.add('olhando'); };
  const olha = e => { const n = e.target.closest('.pessoa')?.querySelector('[data-heroi]')?.dataset.heroi; clearTimeout(grade.t); if (n) grade.t = setTimeout(ver, e.type === 'focusin' ? 0 : 90, n); }; grade.addEventListener('mouseover', olha); grade.addEventListener('focusin', olha); grade.addEventListener('mouseleave', () => clearTimeout(grade.t));
  const partesC = filtravel([q, cu, t], grade, () => T.campeoes.filter(x => limpo(x.nome).includes(limpo(q.value)) && (!cu.value || x.custo == cu.value) && (!t.value || x.traits.includes(t.value))), pessoa, 'Nenhum campeão encontrado. Tente outro nome ou limpe os filtros.');
  ver(T.campeoes[0].nome); return [band(el('h1', {}, `${T.campeoes.length} campeões do Set ${T.set}`), el('p', { class: 'nota', style: 'margin:8px 0 20px' }, el('span', { class: 'so-mouse' }, 'Passe o mouse em um campeão para ver ao lado o que ele faz. Clique para abrir os itens e as comps.'), el('span', { class: 'so-dedo' }, 'Toque em um campeão para ver o que ele faz, os itens e as comps. Segurar o dedo mostra um resumo.')), partesC[0], el('div', { class: 'comheroi' }, grade, fixo))];
}
function pagItens(id) {
  const C = T.componentes, TODOS = [...T.itens, ...especiaisPag.criaveis], det = el('div', { class: 'ficha detalhe', role: 'status' }), acha = (a, b) => TODOS.find(i => (i.receita[0] === a && i.receita[1] === b) || (i.receita[0] === b && i.receita[1] === a));
  const marca = b => { tab.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b?.setAttribute('aria-pressed', true); };
  const ver = (i, b) => { marca(b);
    const quem = i.emblema ? especiaisPag.comEmblema(i.nome) : T.comps.flatMap(c => Object.keys(c.itens).filter(n => c.itens[n].includes(i.nome) || c.alternativas[n]?.includes(i.nome)).map(n => [n, c]));
    det.replaceChildren(el('div', { class: 'topo2' }, icone(i.nome), el('div', {}, el('h2', { style: 'margin:0' }, nomeItem(i.nome)), el('div', { class: 'partes' }, i.receita.map(icone)))), el('p', {}, i.efeito + '.'), el('p', { class: 'nota' }, i.receita.map(nomeItem).join(' + ')), ...especiaisPag.tierPorCampeao(i.nome, i.emblema && quem.map(x => x[0]).filter(Boolean)), ...especiaisPag.compsQueUsam(i.nome, quem),
      i.emblema ? el('button', { class: 'acao', style: 'margin-top:14px', onclick: () => $('emb-' + slug(i.nome.slice(0, -7)))?.scrollIntoView({ behavior: 'smooth' }) }, 'Ver mais deste emblema') : ''); };
  // Um componente só: tudo o que ele forma.
  const forma = (c, b) => { marca(b); det.replaceChildren(el('div', { class: 'topo2' }, icone(c), el('div', {}, el('h2', { style: 'margin:0' }, nomeItem(c)), el('p', { class: 'nota', style: 'margin:4px 0 0' }, 'O que dá para fazer com cada componente'))),
    el('div', { class: 'forma-esp' }, C.map(o => [o, acha(c, o)]).filter(x => x[1]).map(([o, i]) => el('button', { onclick: () => ver(i) }, icone(o), el('span', { 'aria-hidden': 'true' }, '='), icone(i.nome), el('span', {}, el('b', {}, nomeItem(i.nome)), el('small', {}, 'com ' + nomeItem(o))))))); };
  const peca = c => el('button', { 'aria-pressed': false, 'aria-label': 'O que dá para fazer com ' + nomeItem(c), onclick: e => forma(c, e.currentTarget) }, icone(c));
  const tab = el('table', { class: 'receitas' }, el('tr', {}, el('th'), C.map(c => el('th', { scope: 'col' }, peca(c)))), C.map(a => el('tr', {}, el('th', { scope: 'row' }, peca(a)), C.map(b => { const i = acha(a, b); return el('td', {}, i && el('button', { 'aria-label': nomeItem(i.nome), onclick: e => ver(i, e.currentTarget) }, icone(i.nome))); }))));
  ver(T.itens.find(i => i.nome === 'Infinity Edge'));
  const mostra = (n, comp) => { const i = TODOS.find(x => x.nome === n), b = [...tab.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === (comp ? 'O que dá para fazer com ' : '') + nomeItem(n)); comp ? forma(n, b) : ver(i, b); (innerWidth < 901 ? det : $('sec-normais')).scrollIntoView({ block: 'start' }); };
  const { partes, abrir, acha: nomeDe } = especiaisPag.buscador([band(el('h2', { id: 'sec-normais' }, 'Itens normais'), el('p', { class: 'nota', style: 'margin-bottom:20px' }, 'O que cada componente vira: cruze uma linha com uma coluna. Clique no item para ver o efeito e quem usa, ou em um componente, como a Espátula ou a Frigideira, para ver tudo o que ele forma.'), el('div', { class: 'dupla' }, el('div', { class: 'rola' }, tab), det)),
    claro(el('h2', {}, 'Itens de tamanho de time'), el('div', { class: 'trio' }, T.itens.filter(i => i.receita.every(r => !C.slice(0, 8).includes(r))).map(i => el('div', { class: 'ficha' }, item(i.nome), el('p', { class: 'nota' }, i.receita.map(nomeItem).join(' + ')), i.efeito)))), ...especiaisPag.secoes(id)], mostra);
  if (id && nomeDe(id)) setTimeout(() => abrir(nomeDe(id)), 80);
  return [band(el('h1', {}, 'Itens & Emblemas')), ...partes];
}
const pagTraits = () => [band(el('h1', { style: 'margin-bottom:22px' }, 'Traits e quem ativa'), el('div', { class: 'tr' }, todasTraits.filter(t => T.traits[t]).map((t, k) => el('div', { class: 'ficha', id: 't-' + slug(t), style: '--k:' + k }, el('h3', {}, icTrait(t), nomeTrait(t)), el('div', { class: 'marcos' }, T.traits[t].map(m => el('span', {}, m))), el('div', { class: 'rostos' }, T.campeoes.filter(c => c.traits.includes(t)).map(c => el('a', { href: '#campeoes-' + slug(c.nome) }, rosto(c.nome)))))))),
  claro(el('h2', {}, 'Traits de um campeão só'), el('div', { class: 'tr' }, todasTraits.filter(t => !T.traits[t]).map((t, k) => el('div', { class: 'ficha', id: 't-' + slug(t), style: '--k:' + k }, el('h3', {}, icTrait(t), nomeTrait(t)), el('div', { class: 'rostos' }, T.campeoes.filter(c => c.traits.includes(t)).map(c => el('a', { href: '#campeoes-' + slug(c.nome) }, rosto(c.nome))))))))];

// planejador
const itemOk = new Map(T.itens.map(i => [i.nome, i])), LUVAS = "Thief's Gloves", junto = s => limpo(s).replace(/ /g, '');
const sanear = t => { const casas = new Set(); return (Array.isArray(t) ? t : []).filter(u => { const k = u?.linha + ',' + u?.coluna; return porNome.has(u?.nome) && [1, 2, 3, 4].includes(u.linha) && [1, 2, 3, 4, 5, 6, 7].includes(u.coluna) && !casas.has(k) && casas.add(k); })
  .map(u => { const i = (Array.isArray(u.itens) ? u.itens : []).filter(x => itemOk.has(x)); return { nome: u.nome, linha: u.linha, coluna: u.coluna, itens: i.includes(LUVAS) ? [LUVAS] : i.slice(0, 3), estrelas: [1, 2, 3].includes(u.estrelas) ? u.estrelas : 1 }; }); };
// Link: campeão.casa.estrelas.item+item, uma unidade por "_". Ex.: ahri.43.3.jeweledgauntlet
const porJunto = new Map(T.campeoes.map(c => [junto(c.nome), c.nome])), itemJunto = new Map(T.itens.map(i => [junto(i.nome), i.nome]));
const paraLink = t => t.map(u => [junto(u.nome), '' + u.linha + u.coluna, u.estrelas, u.itens.map(junto).join('+')].join('.')).join('_');
const doLink = s => { try { return sanear(decodeURIComponent(s).split('_').map(x => { const [n, k, e, i] = x.split('.'); return { nome: porJunto.get(n), linha: +k?.[0], coluna: +k?.[1], estrelas: +e, itens: (i || '').split('+').map(y => itemJunto.get(y)) }; })); } catch { return []; } };
const daComp = (c, us = c.fases.final, final = true) => us.map(u => ({ ...u, itens: [...(c.itens[u.nome] || [])].slice(0, 3), estrelas: final && c.tresEstrelas.includes(u.nome) ? 3 : 1 }));
let time = sanear(ler('time', [])), antes = [];
function salvar(t) { antes.push(JSON.stringify(time)); if (antes.length > 50) antes.shift(); time = t; guardar('time', time); }
async function copiar(txt, b, aviso, feito) { try { await navigator.clipboard.writeText(txt); const t = b.textContent; b.textContent = feito; setTimeout(() => { b.textContent = t; }, 1800); } catch { aviso.textContent = 'O navegador bloqueou a cópia. Copie por aqui: ' + txt; } }

// Arrastar com mouse, caneta ou dedo. No dedo, segure um instante na lista, para ela continuar rolando.
function arrastavel(raiz, pega, solta) {
  raiz.addEventListener('dragstart', e => e.preventDefault());
  raiz.addEventListener('pointerdown', e => {
    const o = !e.button && pega(e.target); if (!o) return;
    const x0 = e.clientX, y0 = e.clientY, dedo = e.pointerType !== 'mouse'; let fant = null, alvo = null, espera = 0;
    const casa = (x, y) => document.elementFromPoint(x, y)?.closest('[data-casa]');
    const comeca = () => { fant = el('div', { class: 'fantasma', style: '--c:' + o.cor }, o.img()); document.body.append(fant); document.body.classList.add('arrastando'); leva(x0, y0); };
    const leva = (x, y) => { fant.style.transform = `translate(${x}px,${y}px)`; const c = casa(x, y); if (c !== alvo) { alvo?.classList.remove('alvo'); alvo = c; c?.classList.add('alvo'); } };
    const move = ev => { if (ev.pointerId !== e.pointerId) return; const d = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (!fant) { if (d < 6) return; if (dedo && o.lista) return fim(); comeca(); } leva(ev.clientX, ev.clientY); };
    const trava = ev => { if (fant) ev.preventDefault(); };
    const fim = ev => {
      clearTimeout(espera); removeEventListener('pointermove', move); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); removeEventListener('touchmove', trava); removeEventListener('contextmenu', trava);
      if (!fant) return; fant.remove(); document.body.classList.remove('arrastando'); alvo?.classList.remove('alvo');
      const mata = k => { k.stopPropagation(); k.preventDefault(); }; addEventListener('click', mata, { capture: true, once: true }); setTimeout(() => removeEventListener('click', mata, { capture: true }), 60);
      if (ev?.type === 'pointerup') { const c = casa(ev.clientX, ev.clientY); solta(o, c ? c.dataset.casa.split(',').map(Number) : null); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', fim); addEventListener('pointercancel', fim); addEventListener('touchmove', trava, { passive: false }); addEventListener('contextmenu', trava);
    if (dedo && o.lista) espera = setTimeout(comeca, 260);
  });
}

function montador(cod) {
  if (cod) { const t = doLink(cod); if (t.length) salvar(t); history.replaceState(null, '', '#montador'); }
  let foco = null, mao = null, aba = 'campeoes', custo = 0, recado = '';
  const mesa = el('div', { class: 'mesa' }), ficha = el('div', { class: 'unidade' }), sin = el('div', { class: 'sinergias' }), presos = el('div', { class: 'presos' }), acoes = el('div', { class: 'acoes' }), aviso = el('p', { class: 'nota', role: 'status' }), lista = el('div', { class: 'estoque' });
  const em = (l, c) => time.find(u => u.linha === l && u.coluna === c), sel = () => foco && em(...foco);
  const larga = () => { mao = null; };
  const por = (nome, l, c) => { salvar([...time.filter(u => u !== em(l, c)), { nome, linha: l, coluna: c, itens: [], estrelas: 1 }]); foco = [l, c]; larga(); atualizar(); };
  const mover = (de, l, c) => { const a = em(...de), b = em(l, c); if (!a || a === b) return; salvar(time.map(u => u === a ? { ...u, linha: l, coluna: c } : u === b ? { ...u, linha: de[0], coluna: de[1] } : u)); foco = [l, c]; atualizar(); };
  const muda = (u, p) => { salvar(time.map(x => x === u ? { ...x, ...p } : x)); atualizar(); };
  const tirar = u => { salvar(time.filter(x => x !== u)); foco = null; atualizar(); };
  const equipar = (u, i) => { foco = [u.linha, u.coluna]; if (u.itens.includes(LUVAS) || (i === LUVAS && u.itens.length) || u.itens.length > 2) { recado = i === LUVAS ? `${nomeItem(LUVAS)} ocupa os 3 espaços. Tire os outros itens antes.` : `${u.nome} já está sem espaço para itens.`; larga(); return atualizar(); } larga(); muda(u, { itens: [...u.itens, i] }); };
  const clicar = (l, c, n) => { const u = em(l, c);
    if (mao?.campeao) por(mao.campeao, l, c);
    else if (mao?.item) { if (u) equipar(u, mao.item); else { recado = 'Solte o item em um campeão do tabuleiro.'; atualizar(); } }
    else if (n) { foco = foco + '' === l + ',' + c ? null : [l, c]; atualizar(); } else if (sel()) mover(foco, l, c); };
  const pegar = o => { const igual = mao && (mao.campeao || mao.item) === (o.campeao || o.item); mao = igual ? null : o; if (o.item && sel()) return equipar(sel(), o.item); atualizar(); };

  arrastavel(mesa, t => { const k = t.closest('.casa.cheia')?.dataset.casa; if (!k) return null; const de = k.split(',').map(Number), n = em(...de).nome; return { de, cor: cor(n), img: () => retrato(n) }; }, (o, c) => c ? mover(o.de, ...c) : tirar(em(...o.de)));
  arrastavel(lista, t => { const b = t.closest('[data-campeao],[data-item]'); if (!b) return null; const { campeao, item } = b.dataset; return { campeao, item, lista: true, cor: campeao ? cor(campeao) : 'var(--ink)', img: () => campeao ? retrato(campeao) : icone(item) }; },
    (o, c) => { if (!c) return; if (o.campeao) por(o.campeao, ...c); else if (em(...c)) equipar(em(...c), o.item); });

  const q = el('input', { type: 'search', placeholder: 'Buscar campeão', 'aria-label': 'Buscar campeão', id: 'busca' }), tr = opcoes('ptrait', 'Trait', [['', 'Toda trait'], ...todasTraits.map(x => [x, nomeTrait(x)])]);
  const custos = el('div', { class: 'custos', role: 'group', 'aria-label': 'Custo' }, [1, 2, 3, 4, 5, 7].map(n => el('button', { style: `--c:var(--c${n})`, 'aria-label': 'Custo ' + n, 'aria-pressed': false, onclick: e => { custo = custo === n ? 0 : n; custos.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget && !!custo)); listar(); } }, n)));
  const filtros = el('div', { class: 'peneira' }, q, tr, custos), grade = el('div', { class: 'banco' });
  q.addEventListener('input', () => listar()); tr.addEventListener('input', () => listar());
  const abas = el('div', { class: 'tabs', role: 'group', 'aria-label': 'O que colocar no tabuleiro' }, [['campeoes', 'Campeões'], ['itens', 'Itens']].map(([k, n]) => el('button', { class: 'tab', 'data-aba': k, onclick: () => abrir(k) }, n)));
  const abrir = k => { aba = k; listar(); };
  lista.append(abas, filtros, grade);
  const carta = c => el('button', { class: 'carta', 'data-campeao': c.nome, style: '--c:' + cor(c.nome), title: `${c.nome}: ${c.traits.map(nomeTrait).join(', ')}`, onclick: () => pegar({ campeao: c.nome }) }, retrato(c.nome), el('b', {}, c.nome), el('i', {}, c.custo), Nucleo.trava(c.nome));
  function listar() {
    abas.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.aba === aba)); filtros.hidden = aba === 'itens'; grade.className = aba === 'itens' ? 'banco deitens' : 'banco'; grade.scrollTop = 0;
    const l = T.campeoes.filter(c => limpo(c.nome).includes(limpo(q.value)) && (!custo || c.custo === custo) && (!tr.value || c.traits.includes(tr.value)));
    grade.replaceChildren(...(aba === 'itens' ? T.itens.map(i => el('button', { class: 'pecaitem', 'data-item': i.nome, title: dica(i.nome), onclick: () => pegar({ item: i.nome }) }, icone(i.nome), el('span', {}, nomeItem(i.nome)))) : l.length ? l.map(carta) : [vazio('Nenhum campeão com esses filtros.')]));
    marcar();
  }
  function marcar() { const tem = new Set(time.map(u => u.nome)); grade.querySelectorAll('button').forEach(b => { const n = b.dataset.campeao || b.dataset.item; b.setAttribute('aria-pressed', !!mao && n === (mao.campeao || mao.item)); b.classList.toggle('usado', tem.has(n)); }); mesa.classList.toggle('esperando', !!mao); }
  const bt = (t, f, off, cls = 'acao') => el('button', { class: cls, onclick: f, ...(off ? { disabled: '' } : {}) }, t);
  function atualizar() {
    const u = sel(), tinha = mesa.contains(document.activeElement) && document.activeElement.dataset.casa, tab = tabuleiro(time, clicar);
    tab.querySelectorAll('[draggable]').forEach(x => x.removeAttribute('draggable')); if (u) tab.querySelector(`[data-casa="${foco}"]`)?.closest('.vaga').classList.add('sel');
    mesa.replaceChildren(tab); if (tinha) tab.querySelector(`[data-casa="${tinha}"]`)?.focus({ preventScroll: true });
    ficha.replaceChildren(...(u ? [el('div', { class: 'quem1', style: '--c:' + cor(u.nome) }, retrato(u.nome), el('div', {}, el('b', {}, u.nome), el('small', {}, porNome.get(u.nome).traits.map(nomeTrait).join(', ')))),
      el('div', { class: 'tabs', role: 'group', 'aria-label': 'Estrelas' }, [1, 2, 3].map(n => el('button', { class: 'tab', 'aria-label': n + (n > 1 ? ' estrelas' : ' estrela'), 'aria-pressed': u.estrelas === n, onclick: () => muda(u, { estrelas: n }) }, '★'.repeat(n)))),
      el('div', { class: 'vagas' }, [0, 1, 2].map(k => { const i = u.itens[k]; return i ? el('button', { 'aria-label': 'Tirar ' + nomeItem(i), title: 'Tirar ' + nomeItem(i), onclick: () => muda(u, { itens: u.itens.filter((_, j) => j !== k) }) }, icone(i)) : el('button', { class: 'livre', 'aria-label': 'Escolher item', title: 'Escolher item', disabled: u.itens.includes(LUVAS) ? '' : null, onclick: () => abrir('itens') }, '+'); })),
      bt('Remover', () => tirar(u), false, 'tab')] : [vazio(mao ? `Agora escolha ${mao.item ? 'um campeão' : 'uma casa'} no tabuleiro.` : time.length ? 'Clique em um campeão do tabuleiro para dar estrelas e itens.' : 'O tabuleiro está vazio. Escolha um campeão na lista ou comece de uma comp pronta.')]));
    ficha.querySelectorAll('[disabled="null"]').forEach(b => b.removeAttribute('disabled'));
    const nomes = [...new Set(time.map(x => x.nome))]; sin.replaceChildren(...(nomes.length ? [traits(nomes)] : [])); const libera = Nucleo.liberarDe(nomes); presos.replaceChildren(...(libera.length ? [el('h2', {}, 'Campeões para liberar'), Nucleo.cartoesLiberar(libera)] : []));
    const com = nomes.filter(n => T.codigos[n]), faltam = nomes.filter(n => !T.codigos[n]), vao = com.slice(0, 10), cod = '02' + vao.map(n => T.codigos[n]).join('').padEnd(30, '0') + 'TFTSet' + T.set;
    acoes.replaceChildren(el('span', { class: 'conta1' }, el('b', {}, time.length), time.length === 1 ? ' campeão' : ' campeões'),
      bt('Copiar para o TFT', e => copiar(cod, e.currentTarget, aviso, 'Código copiado'), !vao.length, 'marcar'), bt('Copiar link', e => copiar((extra?.site ?? location.href.split('#')[0]) + '#montador-' + paraLink(time), e.currentTarget, aviso, 'Link copiado'), !time.length), ...(extra ? [bt('Salvar', e => { extra.salvarTime(time, paraLink(time)); e.currentTarget.textContent = 'Salvo'; }, !time.length)] : []),
      bt('Espelhar', () => { salvar(time.map(x => ({ ...x, coluna: 8 - x.coluna }))); foco = foco && [foco[0], 8 - foco[1]]; atualizar(); }, !time.length), bt('Desfazer', () => { time = JSON.parse(antes.pop()); guardar('time', time); foco = null; atualizar(); }, !antes.length), bt('Limpar', () => { salvar([]); foco = null; atualizar(); }, !time.length));
    aviso.textContent = recado || [faltam.length ? `O código vai sem ${faltam.join(' e ')}, que ainda não tem número conhecido no TFT.` : '', com.length > 10 ? `O TFT aceita 10 campeões. Ficam de fora: ${com.slice(10).join(', ')}.` : ''].filter(Boolean).join(' '); recado = '';
    marcar();
  }
  const base = opcoes('base', 'Começar de uma comp', [['', 'Começar de uma comp'], ...T.comps.map(c => [c.id, c.nome])]);
  base.addEventListener('change', () => { const c = T.comps.find(x => x.id === base.value); if (c) { salvar(daComp(c)); foco = null; larga(); atualizar(); } base.value = ''; });
  const tecla = e => { if (e.target.closest?.('input,select')) return; if (e.key === 'Escape') { larga(); foco = null; atualizar(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel()) { e.preventDefault(); tirar(sel()); } };
  addEventListener('keydown', tecla); sair = () => removeEventListener('keydown', tecla);
  atualizar(); listar();
  return [band(el('div', { class: 'cabeca' }, el('div', {}, el('h1', {}, 'Planejador'), el('p', { class: 'nota' }, 'Arraste ou toque para montar. Solte fora do tabuleiro para remover.')), base), el('div', { class: 'oficina' }, mesa, el('div', { class: 'controle' }, ficha, sin, acoes, aviso), lista), presos)];
}
function simulacao() {
  const s = Simulacao(); sair = s.sair;
  return [band(el('h1', {}, 'O overlay em jogo'), el('p', { class: 'nota' }, 'Partida de exemplo com o overlay de verdade por cima. Troque a comp no painel, arraste pela barra de cima e clique em Atualizar para ver a loja ser marcada.'), ...s.no),
    claro(el('div', { class: 'etapas' }, [['Hoje', 'O TFT marca a loja com o código da comp, colado no Planejador de Equipe.'], ['Com a Overwolf', 'As molduras desta simulação aparecem sozinhas na partida. Falta a Overwolf aprovar o app.'], ['O que ele lê', 'Só a sua loja, e só para marcar a comp que você escolheu. Nada sobre os adversários.']].map(([t, d]) => el('div', { class: 'ficha' }, el('h3', {}, t), d))))];
}
const dia = d => d.split('-').reverse().join('/');
function baixar() {
  const G = window.GUIA_APP || {}, lista = (t, l) => el('div', { class: 'ficha' }, el('h3', {}, t), el('ol', {}, l.map(x => el('li', {}, x))));
  return [band(el('h1', {}, 'Guia TFT para Windows'), el('p', {}, `Versão ${G.versao}${G.mb ? `, ${G.mb} MB` : ''}. Windows 10 ou 11, 64 bits.`),
      el('div', { class: 'botoes' }, G.download ? el('a', { class: 'marcar', href: G.download }, 'Baixar para Windows') : el('button', { class: 'marcar', disabled: '' }, 'Download ainda não aberto')),
      G.download ? null : vazio('O download abre depois que a Riot analisar o app.'), G.sha256 ? el('p', { class: 'nota sha' }, 'SHA-256 do arquivo: ' + G.sha256) : null),
    claro(el('div', { class: 'tresp' }, lista('Como instalar', ['Abra o instalador e siga os passos.', 'O Guia TFT entra na Área de Trabalho, no menu Iniciar e na lista de programas do Windows, de onde você desinstala quando quiser.', 'O Windows pode avisar que não conhece o app, porque ele ainda não tem assinatura digital.', 'No TFT, use o modo Janela sem bordas.']),
      el('div', { class: 'ficha' }, el('h3', {}, 'Como ele se atualiza'), el('p', {}, 'Comps, itens, correções e telas novas chegam sozinhos. O app confere ao abrir e a cada 6 horas, sem reinstalar.'), el('p', {}, 'Só uma mudança grande no programa pede um instalador novo, e aí aparece um botão para baixar.')),
      el('div', { class: 'ficha' }, el('h3', {}, 'O que ele não faz'), el('p', {}, 'Não lê a memória do jogo, não joga por você e não rastreia adversários.')))),
    band(el('h2', {}, 'Atualizações do guia'), el('p', { class: 'nota' }, `Dados do patch ${T.patch}, de ${dia(T.atualizado)}.`), el('ul', { class: 'novas' }, T.novidades.map(n => el('li', {}, el('b', {}, `${dia(n.data)}, patch ${n.patch}`), el('span', {}, n.texto)))))];
}
const texto = (titulo, ...partes) => [band(el('h1', { style: 'margin-bottom:22px' }, titulo), el('div', { class: 'texto' }, partes.flatMap(([t, ...ps]) => [t ? el('h3', {}, t) : null, ...ps.map(p => el('p', {}, p))])))];
const CONTATO = () => el('p', {}, 'Dúvidas: ', el('a', { href: 'https://github.com/jeffersonlol1515-sys/guia-tft/issues', target: '_blank', rel: 'noopener' }, 'abra um chamado no GitHub'), '.');
const about = () => texto('About Guia TFT',
  ['', 'Guia TFT is a free Teamfight Tactics guide in Brazilian Portuguese: a website and a Windows overlay that show the same static content.'],
  ['What players see', 'Team comps with early, mid and final boards, positioning, recommended items, alternative items, artifacts, radiant items, emblems and augments that fit each comp, leveling plans, champions, traits and an item recipe table. Some comps depend on one augment and are listed apart, with their own fixed board and items. On the website, players can filter this fixed list by champion, trait, item or augment; the filter is a manual search of the guide and is not part of the overlay. Players can also tick, by hand, the item components they want to check. The site then shows which recipes those components make and which champions in the guide use them, with a letter that rates the item on each champion. They can also mark artifacts, radiant items and finished items on a champion; the site then lists the items still missing from the fixed list the guide recommends for that champion. Recipes are sorted by that same fixed list, main carry first. If the player opens another comp, the items they marked stay marked, and the site proposes a champion of that comp for each one until the player confirms or changes it. That letter is our own editorial opinion, computed only from the item lists in the guide. Players can also pick, by hand, up to three augments and see a letter for each one in the comp they opened; that letter is our opinion too. When an augment gives an item, emblem or artifact, they can also note, by hand, which options they saw and which one they took, and see the same fixed letter for each. Nothing is read from the game, and these tools are not part of the overlay. Players choose a comp themselves. Hovering a champion shows a card with its role and its ability text, which is the same for every player and never changes during a game.', 'The overlay is a normal always-on-top window. It can be moved, resized, collapsed or hidden. A button copies a Team Planner code, which the player pastes into TFT. Players can switch comps there and can edit the board of a comp by hand, like in a planner: they search a champion and place, move or remove it. The overlay does not suggest changes. One setting, off by default, adds a check mark in the overlay to items that the player marked by hand as built in the main window. It only repeats what the player marked: it shows no loose components and no advice on what to build next.'],
  ['What it does not do', 'No win rates or average placements. No opponent tracking, scouting or matchup prediction. No advice based on the current game state. It does not read game memory, capture the screen or automate any input.'],
  ['Data', 'Names, costs and images come from Riot Data Dragon. The larger champion art is the official Set 19 art, taken from the game files through CommunityDragon. Comps are reviewed after each patch. Tier letters (S to D) for comps, items and augments are editorial opinions published by the guides credited on the Tiers page, fixed for the patch. They are not statistics and they do not react to a live game. The product does not call the Riot Games API and does not ask for a Riot account.'],
  ['Planned, not active', 'The in-game simulation on this site shows frames around shop champions that belong to the comp the player picked. This is a mock-up. In a live game it would need Overwolf shop data, and it will stay off unless Overwolf and Riot approve it.', extra?.site != null ? null : el('a', { href: '#simulacao' }, 'Open the simulation')],
  ['Legal', 'Guia TFT is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.']);
const termos = () => [...texto('Termos de uso',
  ['', 'O Guia TFT é gratuito. Ao usar o site ou o app, você concorda com estes termos.'],
  ['O que ele é', 'Um guia de comps, itens e posicionamento. As comps são sugestões e não garantem resultado. Os dados podem ficar desatualizados depois de um patch.'],
  ['Uso', 'Use o app conforme os Termos de Serviço da Riot Games. Não modifique o app para ler ou automatizar o jogo.'],
  ['Garantia', 'O site e o app são oferecidos como estão, sem garantia. Eles podem mudar ou sair do ar.'],
  ['Riot Games', AVISO]), band(CONTATO())];
const privacidade = () => [...texto('Privacidade',
  ['', 'O Guia TFT não pede cadastro, não pede sua conta da Riot e não tem anúncios nem ferramentas de análise de visitas.'],
  ['O que fica no seu computador', 'O tabuleiro do planejador, as comps e os times salvos, o diário que você escreve, os itens que você marca e as preferências do overlay, como tamanho, posição e comp escolhida. Nada disso é enviado para nós.'],
  ['O que passa pela internet', 'O site e os dados do app ficam no GitHub Pages, e as letras do site vêm do Google Fonts. Como em qualquer acesso, esses serviços recebem o seu endereço IP. O app confere dados e telas novos no nosso site ao abrir e a cada 6 horas.'],
  ['Área de transferência', 'O app só copia o código da comp quando você clica em Marcar na loja. Ele não lê o que você copiou.']), band(CONTATO())];
// A simulação saiu do menu a pedido do Jefferson. O endereço continua, com atalho só em #about, porque a Riot está analisando essa moldura.
const OCULTAS = ['about', 'termos', 'privacidade', 'simulacao'];
const PAGINAS = { inicio, comps, campeoes, tiers, aprimoramentos: aprimoramentosPag, itens: pagItens, traits: pagTraits, montador, simulacao, baixar, about, termos, privacidade, ideia: () => paginaIdeia({ el, band, claro }, f => { sair = f; }) };
extra = window.AppGuia?.({ T, Nucleo, el, band, claro, cor, slug, limpo, guardar, ler, retrato, rosto, pintura, artes, luzes, palco3d, cartaz, vazio, dia, opcoes, desenhar: () => desenhar() });
if (extra) { if (!extra.web) for (const k of ['ideia', 'baixar']) delete PAG[k]; Object.assign(PAG, extra.nomes); Object.assign(PAGINAS, extra.paginas); Object.assign(LUZ, extra.luzes); }
function desenhar() {
  const [p, ...r] = location.hash.slice(1).replace(/^tiers-(prata|ouro|prismatico)$/, 'aprimoramentos-$1').split('-'), pag = PAG[p] || (OCULTAS.includes(p) && !(extra && !extra.web && p === 'simulacao')) ? p : 'inicio', foc = document.activeElement?.id;
  sair?.(); sair = null; ilumina(pag === 'comps' && LUZ[r.join('-')] ? r.join('-') : pag);
  const daqui = location.hash || '#inicio';
  if (pag === 'comps' && T.comps.some(c => c.id === r.join('-'))) { if (daqui !== paginaAntes) { if (peloMenu || !paginaAntes) volta = '#comps'; else if (!T.comps.some(c => paginaAntes === '#comps-' + c.id)) volta = paginaAntes; } ultima = r.join('-'); guardar('ultima', ultima); }
  paginaAntes = daqui; peloMenu = false;
  if (extra) extra.nav(pag, PAG, menuComps); else $('nav').replaceChildren(...Object.entries(PAG).map(([k, n]) => el('a', { href: '#' + k, ...(k === pag ? { 'aria-current': 'page' } : {}) }, n)));
  $('pagina').replaceChildren(...PAGINAS[pag](r.join('-')));
  document.title = (pag === 'comps' && T.comps.find(c => c.id === r.join('-'))?.nome || PAG[pag] || { about: 'About', simulacao: 'Simulação do overlay', termos: 'Termos de uso', privacidade: 'Privacidade' }[pag] || `Comps de TFT, Set ${T.set}`) + ' | Guia TFT';
  const at = $('nav').querySelector('[aria-current]'); if (at) $('nav').scrollLeft = at.offsetLeft - ($('nav').clientWidth - at.offsetWidth) / 2;
  if (foc) $(foc)?.focus({ preventScroll: true });
}
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); $('pagina').scrollTo(0, 0); }); desenhar();
}
