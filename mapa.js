// Mapa de comps: faixas de tier, comps condicionais à parte e um filtro que acende as que combinam. É busca no guia: não lê nem pergunta nada da partida.
window.MapaComps = ({ limpo }) => {
  const { T, el, LETRAS, RARIDADES, selo, cor, arte, icTrait, nomeTrait, nomeItem, nomeAug, iconeAug, icone, retrato, porNome } = Nucleo;
  const condicional = c => !!c.condicao, cabeca = c => T.comps.find(x => x.grupo && x.grupo === c.grupo && !condicional(x) === !condicional(c)) || c;
  const irmas = c => c.grupo ? T.comps.filter(x => x.grupo === c.grupo) : [c];
  const nomes = c => [...new Set([...Object.values(c.fases).flat().map(u => u.nome), ...(c.flex || []).map(f => f.entra)])];
  // O que cada filtro procura em uma comp.
  const TEM = {
    campeao: c => nomes(c), trait: c => Nucleo.calcularTraits(c.fases.final.map(u => u.nome)).filter(t => t.ativo).map(t => t.nome),
    item: c => [...Object.values(c.itens), ...Object.values(c.alternativas), ...Object.values(c.especiais || {}).map(e => e.artefatos)].flat().concat((c.emblemas || []).map(e => e.nome)),
    aug: c => Object.values(c.aprimoramentos || {}).flat().concat(c.condicao?.aprimoramento || []) };
  const unicos = f => [...new Set(T.comps.flatMap(f))], porNomePt = f => (a, b) => f(a).localeCompare(f(b));
  const GRUPOS = { campeao: ['Campeão', n => n, retrato], trait: ['Trait', nomeTrait, icTrait], item: ['Item', nomeItem, icone], aug: ['Aprimoramento', nomeAug, k => el('img', { src: iconeAug(k), alt: '' })] };
  let texto = '', estilo = '', escolhas = [];
  const combina = c => (!estilo || c.estilo.startsWith(estilo)) && limpo([c.nome, ...nomes(c)].join(' ')).includes(limpo(texto)) && escolhas.every(([g, v]) => TEM[g](c).includes(v));
  const peca = (c, vs) => el('a', { class: 'mcomp', href: '#comps-' + c.id, style: '--c:' + cor(c.carregador), title: `${c.nome}. ${c.estilo}` }, el('span', { class: 'mfoto' }, el('img', { src: arte(c.carregador), alt: '', loading: 'lazy' }), condicional(c) ? selo(c.tier) : null, vs.length > 1 ? el('i', { class: 'nvar', title: vs.length + ' variações' }, vs.length) : null, c.condicao?.aprimoramento ? el('img', { class: 'maug', src: iconeAug(c.condicao.aprimoramento), alt: '', title: nomeAug(c.condicao.aprimoramento) }) : null), el('b', {}, c.nome));
  return function mapa() {
    const faixas = el('div', { class: 'escada mapa' }), conta = el('p', { class: 'nota', role: 'status' }), marcas = el('div', { class: 'marcas' });
    const linha = (l, nome, cs) => { const pecas = cs.filter(c => cabeca(c) === c || condicional(c)); return el('section', { class: `degrau t${l}` }, el('h2', { 'aria-label': nome }, l === 'X' ? '?' : l), el('div', { class: 'mfila' }, l === 'X' ? el('p', { class: 'nota' }, 'Condicionais: só valem na situação indicada. O ícone é o aprimoramento que libera a comp, já com o tabuleiro e os itens dele.') : null, pecas.length ? pecas.map(c => { const vs = condicional(c) ? [c] : irmas(c).filter(x => !condicional(x)), p = peca(c, vs); p.vs = vs; return p; }) : el('p', { class: 'nota' }, 'Nenhuma comp do guia está neste tier.'))); };
    const upd = () => {
      const ativo = texto || estilo || escolhas.length; let n = 0;
      faixas.querySelectorAll('.mcomp').forEach(p => { const ok = p.vs.filter(combina); n += ok.length; p.classList.toggle('apagada', !ok.length); p.classList.toggle('acesa', !!ativo && !!ok.length); p.href = '#comps-' + (ok[0] || p.vs[0]).id; });
      conta.textContent = !ativo ? `${T.comps.length} comps no patch ${T.patch}. O número no canto mostra quantas variações ela tem.` : n ? `${n} ${n === 1 ? 'comp combina' : 'comps combinam'} com a busca.` : 'Nenhuma comp combina com tudo isso. Tire uma das escolhas.';
      marcas.replaceChildren(...escolhas.map(([g, v], i) => el('button', { class: 'marca1', title: 'Tirar', onclick: () => { escolhas.splice(i, 1); upd(); } }, GRUPOS[g][2](v), GRUPOS[g][1](v), ' ×')), ...(ativo ? [el('button', { class: 'tab', onclick: () => { texto = q.value = estilo = ''; escolhas = []; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === '')); upd(); } }, 'Limpar')] : []));
    };
    const q = el('input', { type: 'search', id: 'qmapa', placeholder: 'Comp ou campeão', 'aria-label': 'Comp ou campeão', value: texto }); q.addEventListener('input', () => { texto = q.value; upd(); });
    const chips = [['', 'Todas'], ['Reroll', 'Reroll'], ['Nível', 'Nível 8 e 9']].map(([v, n]) => el('button', { class: 'tab', 'data-v': v, 'aria-pressed': v === estilo, onclick: e => { estilo = v; chips.forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); upd(); } }, n));
    const listas = Object.entries(GRUPOS).map(([g, [nome, f]]) => { const s = el('select', { 'aria-label': nome, id: 'm' + g }, el('option', { value: '' }, '+ ' + nome), unicos(TEM[g]).sort(porNomePt(f)).map(v => el('option', { value: v }, f(v)))); s.addEventListener('change', () => { if (s.value && !escolhas.some(([a, b]) => a === g && b === s.value)) escolhas.push([g, s.value]); s.value = ''; upd(); }); return s; });
    faixas.append(...LETRAS.map(l => [l, T.comps.filter(c => c.tier === l && !condicional(c))]).filter(([, cs]) => cs.length).map(([l, cs]) => linha(l, 'Tier ' + l, cs)), ...(T.comps.some(condicional) ? [linha('X', 'Condicionais', T.comps.filter(condicional))] : []));
    upd();
    return [el('div', { class: 'filtros' }, q, el('div', { class: 'chips', role: 'group', 'aria-label': 'Estilo' }, chips), listas), marcas, conta, faixas];
  };
};
