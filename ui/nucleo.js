// Funções compartilhadas. Só mostram o guia escolhido pela pessoa: nada aqui lê a partida.
window.Nucleo = (() => {
  const T = window.TFT, porNome = new Map(T.campeoes.map(c => [c.nome, c])), icones = (window.TFT_ICONES) || { campeoes: {}, itens: {} }, nomes = window.TFT_NOMES || {};
  const BASE = new URL('icones/', document.currentScript.src).href;
  // Ícone embutido (data:), baixado depois da instalação ou o que veio no app.
  const P = window.janela?.pacote, novos = new Set(P?.novos), url = f => f.startsWith('data:') ? f : (novos.has(f) ? P.pasta : BASE) + f;
  const el = (tag, props = {}, ...filhos) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'style' ? e.style.cssText = v : e.setAttribute(k, v);
    e.append(...filhos.flat().filter(x => x != null)); return e;
  };
  const cor = n => `var(--c${porNome.get(n)?.custo ?? 1})`;
  const nomeItem = n => nomes[n] || n, nomeTrait = t => (window.TFT_TRAITS || {})[t] || t;
  function calcularTraits(unidades) {
    const cont = {};
    for (const n of new Set(unidades)) for (const t of porNome.get(n)?.traits ?? []) cont[t] = (cont[t] || 0) + 1;
    return Object.entries(cont).map(([nome, total]) => {
      const marcos = T.traits[nome] || [1], ativo = marcos.filter(m => m <= total).pop() || 0;
      return { nome, total, ativo, proximo: marcos.find(m => m > total) };
    }).sort((a, b) => (b.ativo > 0) - (a.ativo > 0) || b.total - a.total || a.nome.localeCompare(b.nome));
  }
  const curto = n => n.replace(' & Willump', '').replace('True Damage ', 'TD ').replace(' Glasc', '');
  const retrato = n => icones.campeoes[n] ? el('img', { src: url(icones.campeoes[n]), alt: '', loading: 'lazy' }) : null;
  const face = n => [retrato(n) || el('span', {}), el('em', {}, curto(n))];
  function tabuleiro(unidades, aoClicar, comp) {
    const mapa = new Map(unidades.map(u => [u.linha + ',' + u.coluna, u])), t = el('div', { class: 'tabuleiro' });
    for (let l = 1; l <= 4; l++) {
      const f = el('div', { class: 'fila' + (l % 2 ? '' : ' par') });
      for (let c = 1; c <= 7; c++) {
        const u = mapa.get(l + ',' + c), n = u?.nome, its = u?.itens || comp?.itens[n], est = u?.estrelas || (comp?.tresEstrelas.includes(n) ? 3 : 0), a = { class: 'casa' + (n ? ' cheia' : ''), title: n || '', style: n ? '--c:' + cor(n) : '' };
        if (aoClicar) { a.type = 'button'; a['aria-label'] = `Linha ${l}, casa ${c}: ${n || 'vazia'}`; a['data-casa'] = l + ',' + c; if (n) a.draggable = true; a.onclick = () => aoClicar(l, c, n); }
        const h = el(aoClicar ? 'button' : 'div', a, n ? face(n) : []);
        if (!n || !(comp || u.itens)) { f.append(h); continue; }
        f.append(el('div', { class: 'vaga' }, h, est > 1 ? el('i', { class: 'estrelas', title: est + ' estrelas' }, '★'.repeat(est)) : null,
          its?.length ? el('div', { class: 'mini' }, its.map(icone)) : null));
      }
      t.append(f);
    }
    return t;
  }
  const icTrait = t => icones.traits?.[t] ? el('img', { class: 'ict', src: url(icones.traits[t]), alt: '' }) : null;
  const traits = us => el('ul', { class: 'traits' }, calcularTraits(us).map(t => el('li', { class: t.ativo ? 'on' : '' }, icTrait(t.nome), `${t.total}${!t.ativo && t.proximo ? '/' + t.proximo : ''} ${nomeTrait(t.nome)}`)));
  const item = n => el('span', {}, icones.itens[n] ? el('img', { src: url(icones.itens[n]), alt: '' }) : null, nomeItem(n));
  const receita = new Map(T.itens.map(i => [i.nome, i]));
  const dica = n => { const i = receita.get(n); return i ? `${nomeItem(n)} = ${i.receita.map(nomeItem).join(' + ')}. ${i.efeito}` : nomeItem(n); };
  const icone = n => icones.itens[n] ? el('img', { class: 'ico', src: url(icones.itens[n]), alt: nomeItem(n), title: dica(n) }) : el('span', { class: 'ico', title: dica(n) }, nomeItem(n).slice(0, 3));
  const comReceita = n => el('div', { class: 'feito' }, icone(n), el('div', {}, el('b', {}, nomeItem(n)), el('div', { class: 'partes' }, receita.get(n).receita.map(icone))));
  const itens = c => el('div', { class: 'kits' }, Object.entries(c.itens).map(([n, l]) => el('article', { class: 'kit', style: '--c:' + cor(n) },
    el('h4', {}, retrato(n), n), el('div', { class: 'principais' }, l.map(comReceita)),
    c.alternativas[n] ? el('div', { class: 'alt' }, el('small', {}, 'Também serve'), el('div', { class: 'linha' }, c.alternativas[n].map(comReceita))) : null)));
  // Tabela fixa, igual a uma cola impressa: não pergunta nem descobre quais componentes a pessoa tem.
  function porComponente(c) {
    const usos = new Map();
    for (const [grupo, principal] of [[c.itens, true], [c.alternativas, false]]) for (const [camp, l] of Object.entries(grupo)) for (const i of l) {
      const u = usos.get(i) || { principal: false, quem: new Set() }; u.principal ||= principal; u.quem.add(camp); usos.set(i, u);
    }
    return T.componentes.map(k => ({ componente: k, itens: [...usos].filter(([i]) => receita.get(i).receita.includes(k)).map(([nome, u]) => {
      const r = receita.get(nome).receita; return { nome, com: r[0] === k ? r[1] : r[0], principal: u.principal, quem: [...u.quem] };
    }).sort((a, b) => b.principal - a.principal) })).filter(x => x.itens.length);
  }
  const componentes = c => el('div', { class: 'comps-tab' }, porComponente(c).map(k => el('section', { class: 'compo' }, el('h4', {}, icone(k.componente), nomeItem(k.componente)),
    el('div', { class: 'usos' }, k.itens.map(i => el('div', { class: 'uso' + (i.principal ? ' bom' : '') }, el('span', { class: 'conta' }, '+', icone(i.com), '=', icone(i.nome)), el('span', { class: 'txt' }, nomeItem(i.nome)), el('span', { class: 'quem' }, i.quem.map(q => { const r = retrato(q); r?.setAttribute('title', q); return r || q; }))))))));
  const arte = n => icones.splash?.[n] ? url(icones.splash[n]) : '', splash = c => arte(c.carregador) ? `url("${arte(c.carregador)}")` : 'none';
  const compras = c => [...new Set(Object.values(c.fases).flat().map(u => u.nome))].filter(n => c.fases.final.some(u => u.nome === n)).sort((a, b) => porNome.get(a).custo - porNome.get(b).custo);
  const loja = c => el('div', { class: 'loja' }, compras(c).map(n => el('div', { class: 'carta', style: '--c:' + cor(n), title: n }, retrato(n), el('b', {}, curto(n)), el('i', {}, porNome.get(n).custo))));
  const niveis = c => el('div', { class: 'niveis' }, Object.entries(c.niveis).map(([n, e]) => el('div', {}, el('b', {}, 'Nv ' + n), e)));
  const plano = c => el('ol', { class: 'plano' }, c.plano.map(p => el('li', {}, p)));
  const FASES = { early: 'Early', mid: 'Mid', final: 'Final' };
  const iconeAug = k => icones.augs?.[k] ? url(icones.augs[k]) : '';
  const AVISO = 'Guia TFT não é endossado pela Riot Games e não reflete as visões ou opiniões da Riot Games nem de qualquer pessoa oficialmente envolvida na produção ou gestão das propriedades da Riot Games. Riot Games e todas as propriedades associadas são marcas comerciais ou marcas registradas da Riot Games, Inc.';
  return { T, el, cor, porNome, nomeItem, nomeTrait, retrato, calcularTraits, tabuleiro, traits, item, icone, itens, porComponente, componentes, arte, iconeAug, icTrait, dica, splash, loja, niveis, plano, FASES, AVISO };
})();
