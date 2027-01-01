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
// Tier de um aprimoramento em uma comp. Também é regra nossa, fixa: a fonte dá a letra geral e diz quais combinam com cada comp, mas não uma letra por par.
// Indicado na comp: sobe. De uma trait ou de um campeão que a comp não usa: D. Serve para todo mundo: a letra geral, com um degrau a menos por não ser dos indicados.
window.NotaAug = ({ T, Nucleo }) => {
  const { nomeTrait, calcularTraits, letraAug } = Nucleo, ANTIGO = { demonvision: 'Rock', mosher: 'Slayer', oceansong: 'Beach Pop', virtuosos: 'Classical', heavenscale: 'Gu Feng', glitterbomb: 'Hyperpop' }, curto = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const traits = [...Object.entries(ANTIGO), ...Object.keys(T.traits).map(t => [curto(t), t])].sort((a, b) => b[0].length - a[0].length);
  const QUEM = { DA_19_HundredPercentChanceOfSlay: ["Kai'Sa", 'Evelynn'], DA_TheDrop: ['Graves'], DA_TheDropGold: ['Graves'] }, de = k => k.includes('19') || k === 'DA_BodyguardTraining' ? traits.find(([id]) => id.length > 2 && curto(k).includes(id))?.[1] : null;
  const quem = k => QUEM[k] || (k.endsWith('HeroAugment') ? T.campeoes.filter(c => curto(k) === 'da' + curto(c.nome) + '19heroaugment').map(c => c.nome) : null), indicados = c => [...Object.values(c.aprimoramentos || {}).flat(), ...(c.condicao?.aprimoramento ? [c.condicao.aprimoramento] : [])];
  return (c, k) => {
    const geral = letraAug.get(k) || '', r = (letra, porque) => ({ letra, porque, geral }), time = c.fases.final.map(u => u.nome), t = de(k), q = quem(k);
    if (c.condicao?.aprimoramento === k) return r('S', 'É o aprimoramento que faz esta comp funcionar');
    if (indicados(c).includes(k)) return r({ S: 'S', A: 'S', B: 'A' }[geral] || 'B', 'Indicado para esta comp');
    if (q?.length) { const propria = T.comps.find(x => x.condicao?.aprimoramento === k); return q.every(n => time.includes(n)) ? propria ? r('C', `O campeão está aqui, mas rende mais na comp ${propria.nome}`) : r(geral || 'B', `Ajuda ${q.join(' e ')}, que ${q.length > 1 ? 'estão' : 'está'} nesta comp`) : r('D', `Precisa de ${q.join(' e ')}, que não ${q.length > 1 ? 'estão' : 'está'} nesta comp`); }
    if (t && /Crown$|Circlet$/.test(k) && c.emblemas?.some(e => e.nome === t + ' Emblem')) return r('SA'.includes(geral || 'B') ? geral : 'A', `Traz o Emblema de ${nomeTrait(t)}, que a comp aproveita`);
    if (t) { const x = calcularTraits(time).find(y => y.nome === t); return x?.ativo ? r(geral || 'B', `Esta comp usa ${nomeTrait(t)}`) : x ? r('C', `Há pouca gente de ${nomeTrait(t)} nesta comp`) : r('D', `Esta comp não usa ${nomeTrait(t)}`); }
    if (T.comps.some(x => x !== c && (x.carregador === c.carregador || c.grupo && x.grupo === c.grupo) && indicados(x).includes(k))) return r(geral || 'B', 'Indicado em uma comp parecida');
    return geral ? r('ABCDD'['SABCD'.indexOf(geral)], 'Serve em qualquer comp, mas não é dos indicados aqui') : r('', 'Ainda sem tier na fonte');
  };
};
