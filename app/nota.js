// Tier de um item em um campeão, de S a D. É regra nossa, feita só com os itens que o guia indica: nenhuma fonte dá uma letra para cada par.
// S: ideal nesta comp. A: alternativa aqui, ou ideal do campeão em outra comp. B, C e D: quanto o item anda junto com os itens dele nos outros campeões do guia.
window.NotaItem = ({ T, Nucleo }) => {
  const { porNome, nomeItem } = Nucleo, LADRAO = "Thief's Gloves", ideal = new Map(), serve = new Map(), junta = (m, q, l) => { if (!m.has(q)) m.set(q, new Set()); l.forEach(n => m.get(q).add(n)); };
  for (const c of T.comps) { for (const [q, l] of Object.entries(c.itens)) if (l.length) junta(ideal, q, l); for (const [q, l] of Object.entries(c.alternativas || {})) if (l.length) junta(serve, q, l); }
  const kit = q => new Set([...(ideal.get(q) || []), ...(serve.get(q) || [])]), donos = n => [...ideal.keys()].filter(q => kit(q).has(n));
  const combina = (q, n) => { const meus = [...(ideal.get(q) || [])].filter(k => k !== n && k !== LADRAO), d = donos(n).filter(x => x !== q); return meus.length && d.length ? meus.reduce((t, k) => t + d.filter(x => kit(x).has(k)).length / d.length, 0) / meus.length : 0; };
  return (c, q, nome) => {
    const r = (letra, porque) => ({ letra, porque }), e = c.especiais?.[q] || {}, rad = nome.startsWith('Radiant '), n = rad ? nome.slice(8) : nome, aqui = c.itens[q] || [];
    if (nome.endsWith(' Emblem')) {
      const t = nome.slice(0, -7), x = (c.emblemas || []).find(m => m.nome === nome); if (porNome.get(q)?.traits.includes(t)) return r('D', 'Já tem essa trait');
      return x ? x.quem === q ? r('S', 'Indicado aqui para esta comp') : x.quem ? r('B', `Serve na comp, mas vai melhor em ${x.quem}`) : r('A', 'Ajuda esta comp') : r('D', 'A trait não entra nesta comp');
    }
    if (nome.startsWith('Tactician')) return r('', 'Serve em qualquer campeão');
    if (aqui.includes(n)) return r('S', 'Ideal nesta comp');
    if (e.artefatos?.includes(nome)) return r(e.artefatos[0] === nome ? 'S' : 'A', 'Artefato indicado');
    if (c.alternativas?.[q]?.includes(n)) return r('A', 'Alternativa nesta comp');
    if (ideal.get(q)?.has(n)) return r('A', 'Ideal em outra comp');
    if (T.comps.some(x => x.especiais?.[q]?.artefatos?.includes(nome))) return r('A', 'Indicado em outra comp');
    if (serve.get(q)?.has(n)) return r('B', 'Alternativa em outra comp');
    if (!ideal.has(q)) return n === LADRAO ? r('B', 'Bom em quem não tem item próprio') : r('C', 'O guia não dá item a este campeão');
    if (n === LADRAO) return r('D', 'Ocupa as 3 vagas dos itens ideais');
    if (!donos(n).length) return r('C', 'O guia não indica aqui');
    const s = combina(q, n); return s >= .25 && donos(n).length > 2 ? r('B', 'Combina com os itens ideais') : s >= .1 ? r('C', 'Combina pouco') : r('D', 'Não combina');
  };
};
