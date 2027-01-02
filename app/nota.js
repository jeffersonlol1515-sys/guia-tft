// Item de suporte (Arauto de Zeke, Cálice do Poder, Presságio de Randuin e Portal de Zz'Rot): vale pelo que dá a quem está por perto. Regra nossa, pelo tabuleiro final da comp.
// Melhor em quem não leva item próprio e já fica perto de quem aproveita. Zeke serve a quem leva item de velocidade ou de ataque, e o Cálice a quem leva item de poder ou de mana.
window.NotaSuporte = ({ T, Nucleo }) => {
  const TIPO = { "Zeke's Herald": 'va', 'Chalice of Power': 'ap', "Randuin's Omen": 'res', "Zz'Rot Portal": 'cria' }, rec = new Map(T.itens.map(i => [i.nome, i.receita])), PECAS = { va: ['Recurve Bow', 'B.F. Sword'], ap: ['Needlessly Large Rod', 'Tear of the Goddess'] };
  const usa = (c, q, t) => { const l = (c.itens[q] || []).filter(n => q !== Nucleo.tanque(c) && rec.has(n)), k = l.filter(n => rec.get(n).some(p => PECAS[t].includes(p))).length; return k > 1 || k > 0 && l.length < 3; };
  const x = u => u.coluna + (u.linha % 2 ? 0 : .5), longe = (a, b) => { const l = Math.abs(a.linha - b.linha); return Math.max(l, Math.abs(x(a) - x(b)) + l / 2); };
  return { tem: n => n in TIPO, nota: (c, q, n) => {
    const r = (letra, porque) => ({ letra, porque }), us = c.fases?.final || [], eu = us.find(u => u.nome === q), t = TIPO[n]; if (!eu) return r('C', 'O guia não indica aqui');
    const livre = !c.itens[q]?.length, tq = Nucleo.tanque(c), frente = u => u.linha < 3, vaga = 'mas ocupa a vaga de um item ideal';
    if (t === 'cria') return !frente(eu) ? r(livre ? 'C' : 'D', livre ? 'Serve, mas rende mais em alguém da frente' : 'Ocupa a vaga de um item ideal') : livre ? r('A', 'Fica na frente e não leva item próprio') : r('B', `Serve na frente, ${vaga}`);
    if (t === 'res') { const p = us.filter(u => u !== eu && frente(u) && longe(u, eu) <= 1), com = p.some(u => u.nome === tq) || q === tq; if (!frente(eu) || !p.length) return r(frente(eu) ? 'C' : 'D', 'Ninguém da frente fica ao lado'); const diz = `Protege ${[...new Set(p.map(u => u.nome))].sort((a, b) => (b === tq) - (a === tq)).slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' e $1')}`; return livre ? r(com && p.length > 1 ? 'S' : p.length > 1 || com ? 'A' : 'B', diz) : r(p.length > 1 ? 'B' : 'C', `${diz}, ${vaga}`); }
    const quem = us.filter(u => usa(c, u.nome, t)), perto = u => u.linha === eu.linha && Math.abs(u.coluna - eu.coluna) < 3, sim = quem.filter(perto), car = us.find(u => u.nome === c.carregador), alvo = quem.includes(car) ? car : quem[0]; if (!quem.length) return r('D', t === 'va' ? 'Ninguém aqui vive de ataque' : 'Ninguém aqui vive de poder ou mana');
    const ajuda = sim.includes(car) ? car : sim.find(u => u !== eu) || sim[0];
    if (sim.length && livre) return r(sim.includes(car) ? 'S' : 'A', `Fica perto de ${ajuda.nome}, que aproveita`);
    if (sim.length) return r(sim.length > 1 || sim.includes(car) ? 'B' : 'C', `${ajuda === eu ? 'Também aproveita o efeito' : `Fica perto de ${ajuda.nome}`}, ${vaga}`);
    return livre && Math.abs(eu.linha - alvo.linha) < 2 ? r(us.some(u => !c.itens[u.nome]?.length && quem.some(v => v.linha === u.linha && Math.abs(v.coluna - u.coluna) < 3)) ? 'C' : 'A', `Ponha na fileira de ${alvo.nome}, a até 2 casas`) : r(livre ? 'C' : 'D', `Fica longe de ${alvo.nome}`);
  } };
};
// Tier de um item em um campeão, de S a D. É regra nossa, feita só com os itens que o guia indica: nenhuma fonte dá uma letra para cada par.
// S: ideal nesta comp. A: alternativa aqui, ou ideal do campeão em outra comp. B, C e D: quanto o item anda junto com os itens dele nos outros campeões do guia.
window.NotaItem = ({ T, Nucleo }) => {
  const sup = window.NotaSuporte({ T, Nucleo });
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
    if (sup.tem(nome)) return sup.nota(c, q, nome);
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
