{
const { T, el, cor, porNome, tabuleiro, traits, itens, icone, dica, componentes, arte, icTrait, splash, loja, retrato, niveis, plano, item, nomeItem, nomeTrait, FASES, AVISO } = Nucleo, $ = i => document.getElementById(i);
const PAG = { comps: 'Comps', campeoes: 'Campeões', itens: 'Itens', traits: 'Traits', montador: 'Montador', simulacao: 'Overlay em jogo', ideia: 'Próxima versão', baixar: 'Baixar' };
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ''), slug = s => limpo(s).replace(/ +/g, '-');
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const band = (...f) => el('section', { class: 'band' }, f), claro = (...f) => el('section', { class: 'band claro' }, f);
const rosto = n => { const r = retrato(n) || el('span', {}, n); r.style.setProperty('--c', cor(n)); r.title = n; return r; };
const usa = n => T.comps.filter(c => c.fases.final.some(u => u.nome === n));
const vazio = t => el('p', { class: 'nota' }, t);
const cartaz = c => el('a', { class: 'cartaz', href: '#comps-' + c.id, style: '--s:' + splash(c) }, el('b', {}, c.nome), el('small', {}, c.estilo), el('div', { class: 'rostos' }, c.fases.final.map(u => rosto(u.nome))));
const pessoa = c => el('a', { class: 'pessoa', href: '#campeoes-' + slug(c.nome), style: '--c:' + cor(c.nome) }, el('img', { src: arte(c.nome), alt: '', loading: 'lazy' }), el('i', {}, c.custo), el('div', {}, el('b', {}, c.nome), c.traits.map(t => el('small', {}, icTrait(t), nomeTrait(t)))));
const opcoes = (id, nome, l) => el('select', { id, 'aria-label': nome }, l.map(([v, n]) => el('option', { value: v }, n)));
const todasTraits = [...new Set(T.campeoes.flatMap(c => c.traits))].sort((a, b) => nomeTrait(a).localeCompare(nomeTrait(b)));
let fase = 'final', sair = null;
$('legal').textContent = AVISO;
$('links').append(...[['about', 'About (English)'], ['termos', 'Termos de uso'], ['privacidade', 'Privacidade']].map(([k, n]) => el('a', { href: '#' + k }, n)));
if (window.GUIA_APP?.publico) delete PAG.ideia;

function filtravel(filtros, grade, lista, desenha, nada) {
  const upd = () => { const r = lista(); grade.replaceChildren(...(r.length ? r.map(desenha) : [vazio(nada)])); };
  filtros.forEach(f => f.addEventListener('input', upd)); upd();
  return [el('div', { class: 'filtros' }, filtros), grade];
}
function galeria() {
  const q = el('input', { id: 'qcomp', type: 'search', placeholder: 'Comp ou campeão', 'aria-label': 'Comp ou campeão' }), e = opcoes('estilo', 'Estilo', [['', 'Todo estilo'], ['Reroll', 'Reroll'], ['Nível 8', 'Nível 8 e 9']]);
  const usadas = todasTraits.filter(t => T.comps.some(c => c.fases.final.some(u => porNome.get(u.nome).traits.includes(t)))), t = opcoes('tcomp', 'Trait', [['', 'Toda trait'], ...usadas.map(x => [x, nomeTrait(x)])]);
  return filtravel([q, e, t], el('div', { class: 'cartazes' }), () => T.comps.filter(c => c.estilo.startsWith(e.value) && limpo(c.nome + ' ' + c.fases.final.map(u => u.nome).join(' ')).includes(limpo(q.value)) && (!t.value || c.fases.final.some(u => porNome.get(u.nome).traits.includes(t.value)))), cartaz, 'Nenhuma comp encontrada. Tente outro nome ou limpe os filtros.');
}
const inicio = () => [el('section', { class: 'capa' }, el('div', { class: 'mural', 'aria-hidden': 'true' }, [...T.comps, ...T.comps].map((c, i) => el('img', { src: arte(i < 12 ? c.carregador : c.fases.final.map(u => u.nome).filter(n => n !== c.carregador)[i % 5]), alt: '' }))),
  el('div', {}, el('h1', {}, `Guia do Set ${T.set}: ${T.nomeSet}`), el('p', {}, `${T.comps.length} comps do early ao final, com posicionamento, itens e plano de nível. Patch ${T.patch}.`), el('div', { class: 'botoes' }, el('a', { class: 'marcar', href: '#comps' }, 'Ver as comps'), el('a', { class: 'acao', href: '#simulacao' }, 'Ver o overlay em jogo')))),
  band(el('h2', {}, 'Escolha uma comp'), ...galeria()),
  claro(el('div', { class: 'dupla' }, el('div', {}, el('h2', {}, 'Overlay para Windows'), el('p', {}, 'O mesmo guia por cima do TFT. Recolha em uma pílula, deixe uma faixa com os campeões ou amplie para ver tudo.'), el('p', { class: 'nota' }, 'Versão de teste. A distribuição pública depende da aprovação da Riot.')), el('div', { class: 'botoes' }, el('a', { class: 'marcar', href: '#baixar' }, 'Baixar o app'), el('a', { class: 'acao', href: '#montador' }, 'Montar um tabuleiro'))))];

function comps(id) {
  const c = T.comps.find(x => x.id === id); if (!c) return [band(el('h1', { style: 'margin-bottom:22px' }, `Comps do patch ${T.patch}`), ...galeria())];
  const us = c.fases[fase], ajuda = vazio('O botão copia o código da comp. No TFT, abra o Planejador de Equipe, cole a equipe e ligue os lembretes na partida.');
  return [el('section', { class: 'band heroi', style: '--s:' + splash(c) }, el('h1', {}, c.nome), el('p', {}, `${c.estilo}. ${c.resumo}`), el('div', { class: 'botoes' },
      el('button', { class: 'marcar', id: 'marcar', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(c.codigo); b.textContent = 'Código copiado'; } catch { ajuda.textContent = 'Copie este código: ' + c.codigo; } } }, 'Marcar na loja'),
      el('button', { class: 'acao', onclick: () => { salvar(us.map(u => ({ ...u, itens: [...(c.itens[u.nome] || [])], estrelas: c.tresEstrelas.includes(u.nome) ? 3 : 1 }))); location.hash = 'montador'; } }, 'Abrir no montador'))),
    band(el('div', { class: 'dupla' }, el('div', { class: 'palco' }, el('div', { class: 'tabs' }, Object.entries(FASES).map(([k, n]) => el('button', { class: 'tab', 'aria-pressed': k === fase, onclick: () => { fase = k; desenhar(); } }, n))), tabuleiro(us, null, c), traits(us.map(u => u.nome))),
      el('div', {}, el('h2', {}, 'Campeões para comprar'), loja(c), ajuda, el('h2', { style: 'margin-top:26px' }, 'Posicionamento'), el('p', {}, c.posicionamento), vazio('O tabuleiro final segue as casas do guia consultado. No early e no mid, a coluna é uma sugestão.')))),
    claro(el('div', { class: 'trio' }, el('div', {}, el('h2', {}, 'Plano de jogo'), plano(c)), el('div', {}, el('h2', {}, 'Quando subir de nível'), niveis(c)), c.desbloqueios.length ? el('div', {}, el('h2', {}, 'Desbloqueios'), c.desbloqueios.map(d => el('p', {}, d))) : null)),
    band(el('h2', {}, 'Itens principais e alternativas'), itens(c)),
    band(el('h2', {}, 'O que cada componente vira nesta comp'), vazio('Em branco, item principal. Apagado, alternativa.'), componentes(c)),
    claro(el('h3', {}, 'Outras comps'), el('nav', { class: 'vizinhas' }, T.comps.map(x => el('a', { href: '#comps-' + x.id, ...(x === c ? { 'aria-current': 'page' } : {}) }, x.nome))), el('p', { class: 'nota' }, 'Fontes: ', ...c.fontes.flatMap((f, i) => [i ? ', ' : '', el('a', { href: f, target: '_blank', rel: 'noopener' }, new URL(f).hostname)])))];
}
function campeoes(id) {
  const c = T.campeoes.find(x => slug(x.nome) === id);
  if (c) {
    const l = usa(c.nome), it = [...new Set(l.flatMap(x => [...(x.itens[c.nome] || []), ...(x.alternativas[c.nome] || [])]))];
    return [claro(el('div', { class: 'perfil', style: '--c:' + cor(c.nome) }, el('img', { src: arte(c.nome), alt: c.nome }), el('div', {}, el('h1', {}, c.nome), el('p', {}, `Custo ${c.custo}`), traits([c.nome]), it.length ? el('div', {}, el('h3', { style: 'margin-top:20px' }, 'Itens usados nas comps'), el('div', { class: 'bolsa' }, it.map(icone))) : null))),
      band(el('h2', {}, l.length ? `Comps com ${c.nome}` : `Nenhuma comp do guia usa ${c.nome}`), el('div', { class: 'cartazes' }, l.map(cartaz))),
      band(el('h2', {}, 'Quem divide traits'), el('div', { class: 'gente' }, T.campeoes.filter(x => x !== c && x.traits.some(t => T.traits[t] && c.traits.includes(t))).map(pessoa)))];
  }
  const q = el('input', { type: 'search', placeholder: 'Nome', 'aria-label': 'Nome', id: 'q' }), cu = opcoes('custo', 'Custo', [['', 'Todo custo'], ...[1, 2, 3, 4, 5, 7].map(n => [n, 'Custo ' + n])]), t = opcoes('trait', 'Trait', [['', 'Toda trait'], ...todasTraits.map(x => [x, nomeTrait(x)])]);
  return [band(el('h1', { style: 'margin-bottom:22px' }, `${T.campeoes.length} campeões do Set ${T.set}`), ...filtravel([q, cu, t], el('div', { class: 'gente' }), () => T.campeoes.filter(x => limpo(x.nome).includes(limpo(q.value)) && (!cu.value || x.custo == cu.value) && (!t.value || x.traits.includes(t.value))), pessoa, 'Nenhum campeão encontrado. Tente outro nome ou limpe os filtros.'))];
}
function pagItens() {
  const C = T.componentes.slice(0, 8), det = el('div', { class: 'ficha detalhe' }), acha = (a, b) => T.itens.find(i => (i.receita[0] === a && i.receita[1] === b) || (i.receita[0] === b && i.receita[1] === a));
  const ver = (i, b) => { document.querySelectorAll('.receitas [aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b?.setAttribute('aria-pressed', true);
    const quem = T.comps.flatMap(c => Object.keys(c.itens).filter(n => c.itens[n].includes(i.nome) || c.alternativas[n]?.includes(i.nome)).map(n => [n, c]));
    det.replaceChildren(el('div', { class: 'topo2' }, icone(i.nome), el('div', {}, el('h2', { style: 'margin:0' }, nomeItem(i.nome)), el('div', { class: 'partes' }, i.receita.map(icone)))), el('p', {}, i.efeito + '.'), el('p', { class: 'nota' }, i.receita.map(nomeItem).join(' + ')), el('h3', {}, 'Quem usa nas comps'), quem.length ? el('div', {}, quem.map(([n, c]) => el('p', { style: 'margin:4px 0' }, el('a', { href: '#comps-' + c.id }, `${n} em ${c.nome}`)))) : vazio('Nenhuma comp do guia usa este item.')); };
  const tab = el('table', { class: 'receitas' }, el('tr', {}, el('th'), C.map(c => el('th', { scope: 'col' }, icone(c)))), C.map(a => el('tr', {}, el('th', { scope: 'row' }, icone(a)), C.map(b => { const i = acha(a, b); return el('td', {}, el('button', { 'aria-label': nomeItem(i.nome), onclick: e => ver(i, e.currentTarget) }, icone(i.nome))); }))));
  ver(T.itens.find(i => i.nome === 'Infinity Edge'));
  return [band(el('h1', {}, 'O que cada componente vira'), el('p', { class: 'nota', style: 'margin-bottom:20px' }, 'Cruze uma linha com uma coluna. Clique no item para ver o efeito e quem usa.'), el('div', { class: 'dupla' }, el('div', { class: 'rola' }, tab), det)),
    claro(el('h2', {}, 'Itens de tamanho de time'), el('div', { class: 'trio' }, T.itens.filter(i => i.receita.every(r => !C.includes(r))).map(i => el('div', { class: 'ficha' }, item(i.nome), el('p', { class: 'nota' }, i.receita.map(nomeItem).join(' + ')), i.efeito))))];
}
const pagTraits = () => [band(el('h1', { style: 'margin-bottom:22px' }, 'Traits e quem ativa'), el('div', { class: 'tr' }, todasTraits.filter(t => T.traits[t]).map(t => el('div', { class: 'ficha' }, el('h3', {}, icTrait(t), nomeTrait(t)), el('div', { class: 'marcos' }, T.traits[t].map(m => el('span', {}, m))), el('div', { class: 'rostos' }, T.campeoes.filter(c => c.traits.includes(t)).map(c => el('a', { href: '#campeoes-' + slug(c.nome) }, rosto(c.nome)))))))),
  claro(el('h2', {}, 'Traits de um campeão só'), el('div', { class: 'tr' }, todasTraits.filter(t => !T.traits[t]).map(t => el('div', { class: 'ficha' }, el('h3', {}, icTrait(t), nomeTrait(t)), el('div', { class: 'rostos' }, T.campeoes.filter(c => c.traits.includes(t)).map(c => el('a', { href: '#campeoes-' + slug(c.nome) }, rosto(c.nome))))))))];

// montador
const itemOk = new Set(T.itens.map(i => i.nome));
let time = ler('time', []); time = (Array.isArray(time) ? time : []).filter(u => porNome.has(u?.nome) && u.linha >= 1 && u.linha <= 4 && u.coluna >= 1 && u.coluna <= 7).map(u => ({ ...u, itens: (u.itens || []).filter(i => itemOk.has(i)).slice(0, 3), estrelas: [1, 2, 3].includes(u.estrelas) ? u.estrelas : 1 }));
let antes = [], mao = null, foco = null, busca = '';
function salvar(t) { antes.push(JSON.stringify(time)); if (antes.length > 50) antes.shift(); time = t; guardar('time', time); }
function montador() {
  const em = (l, c) => time.find(u => u.linha === l && u.coluna === c), sel = foco && em(...foco);
  const por = (nome, l, c) => { salvar([...time.filter(u => !(u.linha === l && u.coluna === c)), { nome, linha: l, coluna: c, itens: [], estrelas: 1 }]); foco = [l, c]; desenhar(); };
  const mover = (de, l, c) => { const a = em(...de), b = em(l, c); if (!a || a === b) return; salvar(time.map(u => u === a ? { ...u, linha: l, coluna: c } : u === b ? { ...u, linha: de[0], coluna: de[1] } : u)); foco = [l, c]; desenhar(); };
  const muda = p => { salvar(time.map(u => u === sel ? { ...u, ...p } : u)); desenhar(); };
  const tab = tabuleiro(time, (l, c, n) => { if (n) { foco = [l, c]; mao = null; desenhar(); } else if (mao) por(mao, l, c); else if (sel) mover(foco, l, c); });
  if (sel) tab.querySelector(`[data-casa="${foco}"]`)?.parentElement.classList.add('sel');
  tab.addEventListener('dragstart', e => { const h = e.target.closest?.('[data-casa]'); if (h) e.dataTransfer.setData('text/plain', 'casa:' + h.dataset.casa); });
  tab.addEventListener('dragover', e => { if (e.target.closest('[data-casa]')) e.preventDefault(); });
  tab.addEventListener('drop', e => { const h = e.target.closest('[data-casa]'); if (!h) return; e.preventDefault(); const [l, c] = h.dataset.casa.split(',').map(Number), d = e.dataTransfer.getData('text/plain'); if (d.startsWith('casa:')) mover(d.slice(5).split(',').map(Number), l, c); else if (porNome.has(d)) por(d, l, c); });
  const q = el('input', { type: 'search', placeholder: 'Buscar campeão', 'aria-label': 'Buscar campeão', id: 'busca', value: busca }), banco = el('div', { class: 'banco' });
  q.addEventListener('input', () => busca = q.value);
  const carta = c => el('button', { class: 'carta', draggable: 'true', style: '--c:' + cor(c.nome), title: `${c.nome}: ${c.traits.map(nomeTrait).join(', ')}`, 'aria-pressed': mao === c.nome, onclick: e => { mao = mao === c.nome ? null : c.nome; banco.querySelectorAll('[aria-pressed=true]').forEach(b => b.setAttribute('aria-pressed', false)); e.currentTarget.setAttribute('aria-pressed', !!mao); }, ondragstart: e => e.dataTransfer.setData('text/plain', c.nome) }, retrato(c.nome), el('b', {}, c.nome), el('i', {}, c.custo));
  const nomes = [...new Set(time.map(u => u.nome))], cods = nomes.map(n => T.codigos[n]), faltam = nomes.filter(n => !T.codigos[n]), msg = vazio(faltam.length ? 'Ainda não tenho o código de: ' + faltam.join(', ') + '.' : nomes.length > 10 ? 'O código do TFT aceita até 10 campeões.' : '');
  const pode = nomes.length && nomes.length <= 10 && !faltam.length, cod = '02' + cods.join('').padEnd(30, '0') + 'TFTSet' + T.set;
  const bt = (t, f, off) => el('button', { class: 'acao', onclick: f, ...(off ? { disabled: '' } : {}) }, t);
  return [band(el('h1', {}, 'Monte seu tabuleiro'), el('p', { class: 'nota', style: 'margin-bottom:20px' }, 'Arraste um campeão até uma casa, ou clique nele e depois na casa. Clique em quem já está no tabuleiro para dar itens e estrelas.'),
    el('div', { class: 'oficina' }, el('div', { class: 'palco' }, tab, traits(nomes), el('div', { class: 'filtros', style: 'margin-top:20px' }, el('span', { style: 'padding:11px 0' }, `${time.length} no tabuleiro`), bt('Desfazer', () => { time = JSON.parse(antes.pop()); guardar('time', time); foco = null; desenhar(); }, !antes.length), bt('Limpar', () => { salvar([]); foco = null; desenhar(); }, !time.length),
        pode ? el('button', { class: 'marcar', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(cod); b.textContent = 'Código copiado'; } catch { msg.textContent = 'Copie este código: ' + cod; } } }, 'Copiar para o TFT') : null), msg),
      el('div', {}, el('div', { class: 'ficha unidade' }, sel ? [el('h4', { style: '--c:' + cor(sel.nome) }, retrato(sel.nome), sel.nome, el('span', { style: 'flex:1' }), el('button', { class: 'tab', onclick: () => { salvar(time.filter(u => u !== sel)); foco = null; desenhar(); } }, 'Remover')),
          el('div', { class: 'tabs', style: 'margin:8px 0' }, [1, 2, 3].map(n => el('button', { class: 'tab', 'aria-label': n + ' estrelas', 'aria-pressed': sel.estrelas === n, onclick: () => muda({ estrelas: n }) }, '★'.repeat(n)))),
          el('small', {}, sel.itens.length ? 'Clique em um item equipado para tirar.' : 'Escolha até 3 itens.'), el('div', { class: 'bolsa' }, sel.itens.map((i, k) => el('button', { 'aria-label': 'Tirar ' + nomeItem(i), onclick: () => muda({ itens: sel.itens.filter((_, j) => j !== k) }) }, icone(i)))),
          sel.itens.length < 3 ? el('div', { class: 'bolsa', style: 'border-top:1px solid var(--linha);padding-top:8px' }, T.itens.map(i => el('button', { 'aria-label': nomeItem(i.nome), onclick: () => muda({ itens: [...sel.itens, i.nome] }) }, icone(i.nome)))) : null] : vazio('Nenhum campeão selecionado.')),
        ...filtravel([q], banco, () => T.campeoes.filter(c => limpo(c.nome).includes(limpo(q.value))), carta, 'Nenhum campeão com esse nome.'))))];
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
    claro(el('div', { class: 'tresp' }, lista('Como instalar', ['Extraia o zip em uma pasta sua.', 'Abra o arquivo Guia TFT.exe.', 'O Windows pode avisar que não conhece o app, porque ele ainda não tem assinatura digital.', 'No TFT, use o modo Janela sem bordas.']),
      el('div', { class: 'ficha' }, el('h3', {}, 'Como ele se atualiza'), el('p', {}, 'Comps, itens e ícones novos chegam sozinhos. O app confere ao abrir e a cada 6 horas, sem reinstalar.'), el('p', {}, 'Quando sai uma versão nova do próprio app, aparece um botão para baixar.')),
      el('div', { class: 'ficha' }, el('h3', {}, 'O que ele não faz'), el('p', {}, 'Não lê a memória do jogo, não joga por você e não rastreia adversários.')))),
    band(el('h2', {}, 'Atualizações do guia'), el('p', { class: 'nota' }, `Dados do patch ${T.patch}, de ${dia(T.atualizado)}.`), el('ul', { class: 'novas' }, T.novidades.map(n => el('li', {}, el('b', {}, `${dia(n.data)}, patch ${n.patch}`), el('span', {}, n.texto)))))];
}
const texto = (titulo, ...partes) => [band(el('h1', { style: 'margin-bottom:22px' }, titulo), el('div', { class: 'texto' }, partes.flatMap(([t, ...ps]) => [t ? el('h3', {}, t) : null, ...ps.map(p => el('p', {}, p))])))];
const CONTATO = () => el('p', {}, 'Dúvidas: ', el('a', { href: 'https://github.com/jeffersonlol1515-sys/guia-tft/issues', target: '_blank', rel: 'noopener' }, 'abra um chamado no GitHub'), '.');
const about = () => texto('About Guia TFT',
  ['', 'Guia TFT is a free Teamfight Tactics guide in Brazilian Portuguese: a website and a Windows overlay that show the same static content.'],
  ['What players see', 'Team comps with early, mid and final boards, positioning, recommended items, alternative items, leveling plans, champions, traits and an item recipe table. Players choose a comp themselves.', 'The overlay is a normal always-on-top window. It can be moved, resized, collapsed or hidden. A button copies a Team Planner code, which the player pastes into TFT.'],
  ['What it does not do', 'No win rates or average placements. No opponent tracking, scouting or matchup prediction. No advice based on the current game state. It does not read game memory, capture the screen or automate any input.'],
  ['Data', 'Names, costs and images come from Riot Data Dragon. Comps are reviewed after each patch. The product does not call the Riot Games API and does not ask for a Riot account.'],
  ['Planned, not active', 'The in-game simulation on this site shows frames around shop champions that belong to the comp the player picked. This is a mock-up. In a live game it would need Overwolf shop data, and it will stay off unless Overwolf and Riot approve it.'],
  ['Legal', 'Guia TFT is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.']);
const termos = () => [...texto('Termos de uso',
  ['', 'O Guia TFT é gratuito. Ao usar o site ou o app, você concorda com estes termos.'],
  ['O que ele é', 'Um guia de comps, itens e posicionamento. As comps são sugestões e não garantem resultado. Os dados podem ficar desatualizados depois de um patch.'],
  ['Uso', 'Use o app conforme os Termos de Serviço da Riot Games. Não modifique o app para ler ou automatizar o jogo.'],
  ['Garantia', 'O site e o app são oferecidos como estão, sem garantia. Eles podem mudar ou sair do ar.'],
  ['Riot Games', AVISO]), band(CONTATO())];
const privacidade = () => [...texto('Privacidade',
  ['', 'O Guia TFT não pede cadastro, não pede sua conta da Riot e não tem anúncios nem ferramentas de análise de visitas.'],
  ['O que fica no seu computador', 'O tabuleiro do montador e as preferências do overlay, como tamanho, posição e comp escolhida. Nada disso é enviado para nós.'],
  ['O que passa pela internet', 'O site e os dados do app ficam no GitHub Pages, e as letras do site vêm do Google Fonts. Como em qualquer acesso, esses serviços recebem o seu endereço IP. O app confere dados novos no nosso site ao abrir e a cada 6 horas.'],
  ['Área de transferência', 'O app só copia o código da comp quando você clica em Marcar na loja. Ele não lê o que você copiou.']), band(CONTATO())];
const ideia = () => paginaIdeia({ el, band, claro }, f => { sair = f; });
function desenhar() {
  const [p, ...r] = location.hash.slice(1).split('-'), pag = PAG[p] || ['about', 'termos', 'privacidade'].includes(p) ? p : 'inicio', foc = document.activeElement?.id;
  sair?.(); sair = null;
  $('nav').replaceChildren(...Object.entries(PAG).map(([k, n]) => el('a', { href: '#' + k, ...(k === pag ? { 'aria-current': 'page' } : {}) }, n)));
  $('pagina').replaceChildren(...{ inicio, comps, campeoes, itens: pagItens, traits: pagTraits, montador, simulacao, ideia, baixar, about, termos, privacidade }[pag](r.join('-')));
  if (foc) $(foc)?.focus({ preventScroll: true });
}
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); }); desenhar();
}
