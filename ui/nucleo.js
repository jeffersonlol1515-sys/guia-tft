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
  const nomeItem = n => nomes[n] || (n.endsWith(' Emblem') ? 'Emblema de ' + nomeTrait(n.slice(0, -7)) : n), nomeTrait = t => (window.TFT_TRAITS || {})[t] || t;
  function calcularTraits(unidades) {
    const cont = {};
    for (const n of new Set(unidades)) for (const t of porNome.get(n)?.traits ?? []) cont[t] = (cont[t] || 0) + 1;
    return Object.entries(cont).map(([nome, total]) => {
      const marcos = T.traits[nome] || [1], ativo = marcos.filter(m => m <= total).pop() || 0;
      return { nome, total, ativo, proximo: marcos.find(m => m > total) };
    }).sort((a, b) => (b.ativo > 0) - (a.ativo > 0) || b.total - a.total || a.nome.localeCompare(b.nome));
  }
  const curto = n => n.replace(' & Willump', '').replace('True Damage ', 'TD ').replace(' Glasc', '');
  // Campeões que não aparecem na loja até a pessoa cumprir uma condição: [nível mínimo, condição, traits que contam, campeões que contam].
  // Conferido em 01/01/2027 (patch 19.2b) em três fontes que batem: SeeMeta, PivotTFT e a wiki do LoL. {Trait} vira o nome do jogo em português.
  const LIBERA = { 'Kobuko': [0, 'Tenha Ziggs 2 estrelas com um item', [], ['Ziggs']], 'Ashe': [0, 'Coloque dois itens em um campeão {Beach Pop}', ['Beach Pop']], 'Lulu': [0, 'Com a {Hyperpop} ativa, faça os campeões dela conjurarem 10 vezes', ['Hyperpop']], 'Samira': [0, 'Coloque dois itens em um campeão {Classical}, {Renegade} ou {Trickshot}', ['Classical', 'Renegade', 'Trickshot']], 'Seraphine': [0, 'Atualize a loja 4 vezes antes do carrossel do estágio 2'],
    'Tristana': [0, 'Consiga 5 abates com a {Hyperpop} ativa', ['Hyperpop']], 'Evelynn': [0, 'Coloque em campo 3 campeões diferentes {K/DA} ou {Renegade}', ['K/DA', 'Renegade']], 'Tibbers': [0, 'Tenha Annie 2 estrelas com um item', [], ['Annie']], 'Alistar': [7, 'Coloque uma Cota de Malha em um conjurador ou atirador'], 'Alune': [7, 'Coloque em campo 4 campeões diferentes {Heartsteel} ou {Prodigy}', ['Heartsteel', 'Prodigy']],
    'Jinx': [7, 'Coloque três itens em um campeão {Ionic Spark} ou {Hitmaker}', ['Ionic Spark', 'Hitmaker']], 'Kayle': [7, 'Coloque em campo 4 campeões diferentes {Pentakill} ou {Swiftstriker}', ['Pentakill', 'Swiftstriker']], 'Thresh': [0, 'Prenda inimigos por 275 segundos no total com a {Classical}', ['Classical']], 'Vayne': [7, 'Some 5 estrelas em campeões diferentes {Rock} ou {Trickshot} em campo', ['Rock', 'Trickshot']],
    'Wukong': [0, 'Seu time causa 25.000 de dano com a Xayah em campo', [], ['Xayah']], 'Yasuo': [7, 'Some 6 estrelas em campeões diferentes {True Damage} ou {Slayer} em campo. Exemplo: três deles com 2 estrelas', ['True Damage', 'Slayer']], 'Zac': [7, 'Coloque em campo 5 campeões diferentes {Beach Pop} ou {Juggernaut}', ['Beach Pop', 'Juggernaut']],
    'True Damage Akali': [0, 'Ganhe 320 de Bling da {True Damage}. Só vale se a Akali K/DA ainda não foi liberada', ['True Damage']], 'K/DA Akali': [0, 'Some 12 estrelas em campeões {K/DA} diferentes. Só vale se a Akali True Damage ainda não foi liberada', ['K/DA']], 'Aphelios': [0, 'Tenha Alune ou Yone 2 estrelas', [], ['Alune', 'Yone']], 'Gwen': [0, 'Faça os fãs da {Ionic Spark} comemorarem 250 vezes', ['Ionic Spark']],
    'Janna': [0, 'Ganhe 25 de ouro de juros com a Xayah em campo', [], ['Xayah']], 'Lee Sin': [0, 'Cause 40 de dano em jogadores com a Xayah em campo', [], ['Xayah']], 'Mordekaiser': [0, 'Some 9 estrelas em campeões {Pentakill} diferentes em campo', ['Pentakill']], 'Pyke': [7, 'Termine um combate com 85 de ouro ou mais'], 'Taliyah': [0, 'Comece um combate com um campeão de cada custo em casas da {Beach Pop}', ['Beach Pop']],
    'Teemo': [0, 'Junte 900 de hype da {Hyperpop}', ['Hyperpop']], 'Vladimir': [8, 'Deixe só 1 campeão nas duas linhas da frente'], 'Rakan': [8, 'Vença 4 combates seguidos ou perca 3 seguidos'], 'Smeech': [9, 'Ative 9 traits ou mais, sem contar as únicas'], 'Sona': [10, 'Inspire campeões {Collab} 20 vezes em combates contra jogadores', ['Collab']], 'Baron Nashor': [0, 'Junte os 5 integrantes da banda do Malzahar e cause 60.000 de dano com o seu Malzahar mais forte', [], ['Malzahar']] };
  const comoLiberar = n => { const l = LIBERA[n]; return l && (l[0] ? `A partir do nível ${l[0]}. ` : '') + l[1].replace(/\{(.+?)\}/g, (_, t) => nomeTrait(t)) + '.'; };
  const trava = n => { if (!LIBERA[n]) return null; const s = el('span', { class: 'trava', title: `Precisa liberar ${n}. ${comoLiberar(n)}` }); s.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 018 0v2h1v8H3V7zm2 0h4V5a2 2 0 00-4 0z" fill="currentColor" fill-rule="evenodd"/></svg>'; return s; };
  // Quem precisa ser liberado nesta comp, do mais barato ao mais caro. As peças de troca vêm no fim, como opcionais.
  const liberar = c => liberarDe([...new Set(porNivel(c).flatMap(x => x.us.map(u => u.nome)))], (c.flex || []).map(f => f.entra));
  function liberarDe(time, trocas = []) {
    const ordena = l => l.filter(n => LIBERA[n] && porNome.has(n)).sort((a, b) => porNome.get(a).custo - porNome.get(b).custo);
    const conta = n => { const [, , ts = [], cs = []] = LIBERA[n]; return time.filter(q => q !== n && (cs.includes(q) || porNome.get(q).traits.some(t => ts.includes(t)))).concat(cs.filter(q => !time.includes(q) && porNome.has(q))); };
    return [...ordena(time).map(n => [n, false]), ...ordena([...new Set(trocas)].filter(n => !time.includes(n))).map(n => [n, true])].map(([nome, opcional]) => ({ nome, opcional, nivel: LIBERA[nome][0], conta: conta(nome) }));
  }
  const quemLiberar = c => cartoesLiberar(liberar(c)), cartoesLiberar = l => { return l.length ? el('div', { class: 'liberar' }, l.map(x => el('article', { class: x.opcional ? 'opcional' : '', 'data-libera': x.nome, style: '--c:' + cor(x.nome) }, el('div', { class: 'l-foto' }, retrato(x.nome), trava(x.nome)), el('div', {}, el('b', {}, x.nome, x.nivel ? el('i', {}, 'Nv ' + x.nivel + '+') : null, x.opcional ? el('i', { class: 'l-op' }, 'Opcional') : null), el('p', {}, comoLiberar(x.nome).replace(/^A partir do nível \d+\. /, '')),
    x.conta.length ? el('div', { class: 'l-conta' }, el('small', {}, 'Contam na comp:'), x.conta.slice(0, 8).map(q => { const r = retrato(q) || el('span', {}); r.title = q; r.alt = q; r.style.setProperty('--c', cor(q)); return r; })) : null)))) : null; };
  const retrato = n => icones.campeoes[n] ? el('img', { src: url(icones.campeoes[n]), alt: '', loading: 'lazy', 'data-heroi': n }) : null;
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
        f.append(el('div', { class: 'vaga', ...(comp ? { 'data-dono': n } : {}) }, h, est > 1 ? el('i', { class: 'estrelas', title: est + ' estrelas' }, '★'.repeat(est)) : null, trava(n),
          its?.length ? el('div', { class: 'mini' }, its.map(icone)) : null));
      }
      t.append(f);
    }
    return t;
  }
  const icTrait = t => icones.traits?.[t] ? el('img', { class: 'ict', src: url(icones.traits[t]), alt: '' }) : null;
  const traits = us => el('ul', { class: 'traits' }, calcularTraits(us).map(t => el('li', { class: t.ativo ? 'on' : '' }, icTrait(t.nome), `${t.total}${!t.ativo && t.proximo ? '/' + t.proximo : ''} ${nomeTrait(t.nome)}`)));
  const iconeAug = k => icones.augs?.[k] ? url(icones.augs[k]) : '';
  const item = n => el('span', {}, icones.itens[n] ? el('img', { src: url(icones.itens[n]), alt: '' }) : null, nomeItem(n));
  // Letras S a D: opinião dos sites em T.tiers.fontes, fixas por patch. Dados antigos podem não ter tiers, então tudo aqui aceita a falta.
  const LETRAS = ['S', 'A', 'B', 'C', 'D'], RARIDADES = { prata: 'Prata', ouro: 'Ouro', prismatico: 'Prismático' };
  const letras = new Map(Object.values(T.tiers?.itens || {}).flatMap(g => LETRAS.flatMap(l => (g[l] || []).map(n => [n, l]))));
  const letraAug = new Map(Object.values(T.aprimoramentos || {}).flatMap(g => LETRAS.flatMap(l => (g[l] || []).map(k => [k, l]))));
  // Todos os aprimoramentos, com o nível de cada um. Os de augsSemTier estão no jogo, mas a fonte ainda não deu letra.
  const nivelAug = new Map([...Object.entries(T.aprimoramentos || {}).flatMap(([g, o]) => Object.values(o).flat().map(k => [k, g])), ...Object.entries(T.augsSemTier || {}).flatMap(([g, l]) => l.map(k => [k, g]))]);
  // Busca pelo nome, pelo efeito ("10 de ouro") ou pelo nível. Devolve [id, como achou], os do nome primeiro.
  const semAcento = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 \n+]/g, '').replace(/\s+/g, ' ').trim(), TROCA = { gold: 'ouro', golds: 'ouro', ouros: 'ouro', moeda: 'ouro', moedas: 'ouro', dinheiro: 'ouro', silver: 'prata', prismatic: 'prismatico' }; let fichas = null;
  function buscarAug(texto, nivel) {
    fichas ||= [...nivelAug].map(([k, g]) => ({ k, g, n: semAcento(nomeAug(k)), e: ' ' + semAcento(textoAug(k)) })); const t = semAcento(texto).split(' ').map(p => TROCA[p] || p).join(' '), ps = t.split(' ').filter(p => p && !['de', 'da', 'do', 'recebe', 'tanto', 'que'].includes(p)), l = fichas.filter(f => !nivel || f.g === nivel);
    if (!t) return nivel ? l.map(f => [f.k, 'nivel']) : []; if (!ps.length) return l.filter(f => f.n.startsWith(t)).map(f => [f.k, 'nome']);
    const so = ps.map(p => ({ prata: 'prata', ouro: 'ouro', prismatico: 'prismatico' })[p]), por = (f, x) => x === 'e' ? ps.every((p, i) => /^\d+$/.test(p) && ps[i + 1] === 'ouro' ? f.e.includes(` ${p} de ouro`) : f.e.includes(' ' + p) || f.n.includes(p)) : ps.length === 1 && so[0] === f.g;
    const grau = f => f.n.startsWith(t) ? 0 : f.n.includes(t) ? 1 : por(f, 'e') ? (ps.includes('ouro') && !/ recebe (mais )?\d+ de ouro/.test(f.e) ? 2.5 : 2) : por(f, 'g') ? 3 : 9;
    return l.map(f => [f, grau(f)]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || a[0].n.localeCompare(b[0].n)).map(([f, g]) => [f.k, g < 2 ? 'nome' : g < 3 ? 'efeito' : 'nivel']);
  }
  const selo = l => l ? el('i', { class: 'selo t' + l, title: 'Tier ' + l }, l) : null;
  const receita = new Map(T.itens.map(i => [i.nome, i]));
  const dica = n => { const i = receita.get(n); return (i ? `${nomeItem(n)} = ${i.receita.map(nomeItem).join(' + ')}. ${i.efeito}` : nomeItem(n)) + (letras.get(n) ? ` (tier ${letras.get(n)})` : ''); };
  const icone = n => !icones.itens[n] && n.endsWith(' Emblem') && icones.traits?.[n.slice(0, -7)] ? el('img', { class: 'ico', src: url(icones.traits[n.slice(0, -7)]), alt: nomeItem(n), title: dica(n) }) : icones.itens[n] ? el('img', { class: 'ico', 'data-ico': n, src: url(icones.itens[n]), alt: nomeItem(n), title: dica(n) }) : el('span', { class: 'ico', title: dica(n) }, nomeItem(n).slice(0, 3));
  const comSelo = n => el('span', { class: 'comselo' }, icone(n), selo(letras.get(n)));
  // Artefatos, radiantes e emblemas para quando a pessoa tiver um. Lista fixa por comp: não descobre nem pergunta o que caiu.
  const peca = (n, extra) => el('div', { class: 'peca' }, comSelo(n), el('div', {}, el('b', {}, nomeItem(n)), extra ? el('small', {}, extra) : null));
  const grupo = (t, l) => l?.length ? el('div', { class: 'grupo' }, el('small', {}, t), l.map(n => peca(n))) : null;
  const especiais = c => c.especiais ? el('div', { class: 'especiais' },
    c.emblemas?.length ? el('article', { class: 'kit emblemas' }, el('h4', {}, 'Emblemas'), el('div', { class: 'grupo' }, c.emblemas.map(e => peca(e.nome, [e.quem ? 'Em ' + e.quem : e.sobe ? 'Em quem não tem a trait' : 'Em qualquer campeão', e.sobe ? `chega a ${e.sobe} na formação final` : ''].filter(Boolean).join(', '))))) : null,
    Object.entries(c.especiais).map(([n, g]) => el('article', { class: 'kit', 'data-quem': n, style: '--c:' + cor(n) }, el('h4', {}, retrato(n), n), el('div', { class: 'duplo' }, grupo('Artefatos', g.artefatos), grupo('Radiantes', g.radiantes))))) : null;
  // Trocas que a fonte aceita na formação final, e a condição das comps que dependem de um aprimoramento ou item.
  const trocas = c => c.flex?.length ? el('div', { class: 'trocas' }, c.flex.map(f => el('div', { class: 'troca' }, [f.entra, f.sai].filter(Boolean).flatMap((n, i) => { const r = retrato(n) || el('span', {}); r.style.setProperty('--c', cor(n)); return [i ? el('small', {}, 'no lugar de') : null, r, el('b', {}, n), trava(n)]; })))) : null;
  const nomeCondicao = c => c.condicao ? c.condicao.aprimoramento ? nomeAug(c.condicao.aprimoramento) : c.condicao.item ? nomeItem(c.condicao.item) : c.condicao.texto : '';
  const nomeAug = k => (window.TFT_AUGS || {})[k] || k, textoAug = k => (window.TFT_AUGS_TEXTO || {})[k] || '';
  const aug = k => el('div', { class: 'aug', title: textoAug(k) }, el('span', { class: 'comselo' }, iconeAug(k) ? el('img', { src: iconeAug(k), alt: '', loading: 'lazy' }) : null, selo(letraAug.get(k))), el('b', {}, nomeAug(k)));
  const aprimoramentos = c => el('div', { class: 'augs' }, Object.entries(RARIDADES).map(([r, n]) => c.aprimoramentos?.[r]?.length ? el('section', { class: 'raridade ' + r }, el('h4', {}, n), el('div', {}, c.aprimoramentos[r].map(aug))) : null));
  const comReceita = n => el('div', { class: 'feito', 'data-ico': n }, comSelo(n), el('div', {}, el('b', {}, nomeItem(n)), el('div', { class: 'partes' }, receita.get(n).receita.map(icone))));
  // Carregador e tanque principais. O carregador vem da fonte. O tanque é regra nossa: quem leva mais itens de defesa na comp.
  const DEFESA = new Set(['Gargoyle Stoneplate', "Warmog's Armor", 'Crownguard', 'Spirit Visage', "Protector's Vow", 'Steadfast Heart', 'Sunfire Cape', 'Evenshroud', 'Bramble Vest', "Dragon's Claw"]);
  const tanque = c => Object.entries(c.itens).filter(([q]) => q !== c.carregador).map(([q, l]) => [q, l.filter(i => DEFESA.has(i)).length]).sort((a, b) => b[1] - a[1])[0]?.[0];
  // O que cada item faz, em uma palavra ou duas. Resumo nosso do texto do jogo, usado só para saber quais itens fazem a mesma coisa.
  const FAZ = { "Adaptive Helm": 'mana', "Archangel's Staff": 'ap', 'Bloodthirster': 'ad cura', 'Blue Buff': 'mana', 'Bramble Vest': 'res', 'Crownguard': 'escudo ap', 'Deathblade': 'ad', "Dragon's Claw": 'res cura', 'Edge of Night': 'ad salva', 'Evenshroud': 'corte res', 'Gargoyle Stoneplate': 'res', 'Giant Slayer': 'dano', "Guinsoo's Rageblade": 'va', 'Hand of Justice': 'cura dano', 'Hextech Gunblade': 'cura', 'Infinity Edge': 'crit ad', 'Ionic Spark': 'corte res', 'Jeweled Gauntlet': 'crit ap',
    "Kraken's Fury": 'ad va', 'Last Whisper': 'corte', 'Morellonomicon': 'queima ap', "Nashor's Tooth": 'va mana', "Protector's Vow": 'escudo mana', 'Quicksilver': 'livre', "Rabadon's Deathcap": 'ap', 'Red Buff': 'queima', 'Spear of Shojin': 'mana', 'Spirit Visage': 'cura vida', 'Steadfast Heart': 'res', "Sterak's Gage": 'escudo ad', "Striker's Flail": 'crit dano', 'Sunfire Cape': 'queima vida', "Titan's Resolve": 'ad ap', 'Void Staff': 'corte', "Warmog's Armor": 'vida',
    'Titanic Hydra': 'ad vida', 'Horizon Focus': 'dano', 'Eternal Pact': 'mana escudo', 'Gold Collector': 'ad', 'Lich Bane': 'ap', 'Hellfire Hatchet': 'va ad', "Gambler's Blade": 'va', 'Blighting Jewel': 'corte mana', 'Silvermere Dawn': 'livre ad', 'Dawncore': 'mana', "Mogul's Mail": 'res vida', "Wit's End": 'va cura', 'Statikk Shiv': 'va ap', 'Mittens': 'livre', 'Lightshield Crest': 'escudo res', 'Talisman of Ascension': 'vida mana dano', 'Infinity Force': 'vida res va', 'Void Gauntlet': 'vida', 'Cappa Juice': 'ad ap', 'Hullcrusher': 'vida ad',
    'Fishbones': 'va', 'Flickerblades': 'va', 'The Indomitable': 'vida', "Luden's Tempest": 'ap dano', 'Manazane': 'mana', "Seeker's Armguard": 'res ap', 'Forbidden Idol': 'escudo vida', 'Aegis of Dusk': 'res', 'Aegis of Dawn': 'res cura', 'Rapid Firecannon': 'va', "Zhonya's Paradox": 'salva res', "Death's Defiance": 'res cura' };
  const semRad = n => n.startsWith('Radiant ') ? n.slice(8) : n, faz = n => (FAZ[semRad(n)] || '').split(' ').filter(Boolean);
  // Quanto um item ideal ainda vale em um campeão que já tem outros: perde quando repete o que eles fazem, ganha por ser comum nas comps do guia e por vir antes na lista.
  function encaixe(q, n, lugar, com) {
    const l = T.comps.filter(c => c.itens[q]?.length), tem = new Set(com.flatMap(faz));
    return l.filter(c => c.itens[q].includes(n)).length / (l.length || 1) + [.3, .15, 0][lugar] - .45 * faz(n).filter(x => tem.has(x)).length;
  }
  // As 3 vagas de um campeão. O item feito que é ideal, ou o radiante dele, fica na vaga dele. Outro item, como um artefato, entra no lugar do ideal não feito que menos encaixa. Regra nossa.
  function vagas(q, ideais, feitos) {
    const LUVAS = "Thief's Gloves", i0 = feitos.indexOf(LUVAS); if (i0 >= 0) return [{ n: LUVAS, i: i0, feito: true }];
    const sobra = feitos.map((n, i) => ({ n, i })), v = ideais.slice(0, 3).map((n, lugar) => { const k = sobra.findIndex(x => x.n === n), j = k < 0 ? sobra.findIndex(x => semRad(x.n) === n) : k; return j < 0 ? { n, lugar } : { ...sobra.splice(j, 1)[0], lugar, feito: true }; });
    for (const x of sobra) {
      if (v.length < 3) { v.push({ ...x, feito: true }); continue; }
      const livres = v.filter(y => !y.feito); if (!livres.length) break;
      const sai = livres.map(y => [y, encaixe(q, y.n, y.lugar, feitos)]).sort((a, b) => a[1] - b[1] || b[0].lugar - a[0].lugar)[0][0]; v[v.indexOf(sai)] = { ...x, lugar: sai.lugar, feito: true };
    }
    return v;
  }
  const normais = (c, q) => [...new Set([...(c.itens[q] || []), ...(c.alternativas[q] || [])])].filter(i => i !== "Thief's Gloves");
  // Trios fixos: cada artefato indicado pela fonte com os dois primeiros itens da lista do campeão.
  const trios = (c, q) => (c.especiais?.[q]?.artefatos || []).map(a => [a, ...normais(c, q).slice(0, 2)]);
  const comArtefato = c => [[c.carregador, 'Carregador'], [tanque(c), 'Tanque']].filter(([q]) => q && trios(c, q).length).map(([q, p]) => el('div', { class: 'trios' }, el('div', { class: 'trio-quem', style: '--c:' + cor(q) }, retrato(q), el('b', {}, q), el('small', {}, p)), trios(c, q).slice(0, 4).map(t => el('div', { class: 'trio1' }, t.flatMap((n, i) => [i ? el('i', {}, '+') : null, comSelo(n)])))));
  const itens = c => el('div', { class: 'kits' }, Object.entries(c.itens).map(([n, l]) => el('article', { class: 'kit', 'data-quem': n, style: '--c:' + cor(n) },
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
  const loja = c => el('div', { class: 'loja' }, compras(c).map(n => el('div', { class: 'carta', style: '--c:' + cor(n), title: n }, retrato(n), el('b', {}, curto(n)), el('i', {}, porNome.get(n).custo), trava(n))));
  const niveis = c => el('div', { class: 'niveis' }, Object.entries(c.niveis).map(([n, e]) => el('div', {}, el('b', {}, 'Nv ' + n), e)));
  const plano = c => el('ol', { class: 'plano' }, c.plano.map(p => el('li', {}, p)));
  // Posição antes do time final: é sugestão nossa, com a mesma regra em todas as comps. Quem aguenta fica no centro da frente, e quem bate de longe fica no canto do carregador.
  const lugar = (c, us) => {
    const fim = new Map(c.fases.final.map(u => [u.nome, u])), leva = u => !!c.itens[u.nome]?.length, longe = c.fases.final.filter(u => u.linha === 4), k = fim.get(c.carregador), direita = k?.linha > 2 && k.coluna !== 4 ? k.coluna > 4 : longe.filter(u => u.coluna > 4).length * 2 >= longe.length;
    const frente = us.filter(u => u.linha < 4).sort((a, b) => (fim.get(a.nome)?.coluna ?? 4) - (fim.get(b.nome)?.coluna ?? 4)), fundo = us.filter(u => u.linha === 4).sort((a, b) => (b.nome === c.carregador) - (a.nome === c.carregador) || leva(b) - leva(a)), q = frente.length, de = 4 - Math.floor((q - (direita ? 1 : 0)) / 2);
    return [...frente.map((u, i) => ({ ...u, linha: 1, coluna: Math.max(1, de) + i })), ...fundo.map((u, i) => ({ ...u, linha: 4, coluna: direita ? 7 - i : 1 + i }))];
  };
  for (const c of T.comps) for (const f of ['early', 'mid']) c.fases[f] = lugar(c, c.fases[f]);
  // Time de cada nível. O guia traz o early (4), o mid (6) e o final. Os níveis do meio são sugestão nossa: quem já está no time fica, depois entra quem leva item, depois o mais barato.
  function porNivel(c) {
    if (c.prontos) return c.prontos;
    const { early, mid, final: fim } = c.fases, custo = u => porNome.get(u.nome).custo, leva = u => !!c.itens[u.nome]?.length, tem = (l, u) => l.some(x => x.nome === u.nome);
    const preso = (u, q) => (LIBERA[u.nome]?.[0] || 0) > q, parte = (alvo, antes, q) => [...alvo].sort((a, b) => preso(a, q) - preso(b, q) || tem(antes, b) - tem(antes, a) || leva(b) - leva(a) || custo(a) - custo(b)).slice(0, q), l = [{ n: early.length, us: early }];
    for (let n = early.length + 1; n < mid.length; n++) l.push({ n, us: lugar(c, parte(mid, l.at(-1).us, n)), nossa: true });
    l.push({ n: mid.length, us: mid, nossa: !!c.midNosso });
    for (let n = mid.length + 1; n < fim.length; n++) l.push({ n, us: parte(fim, l.at(-1).us, n), nossa: true, casas: true });
    l.push({ n: fim.length, us: fim, final: true, casas: true });
    for (const n of Object.keys(c.niveis).map(Number).sort((a, b) => a - b)) if (n > fim.length) l.push({ n, us: fim, final: true, casas: true, sobra: true });
    return l.map(x => ({ ...x, quando: c.niveis[x.n] || '' }));
  }
  // Versão da pessoa: ela muda o time de um nível no overlay, e fica guardado por comp em 'o-meus' = { id: { niveis: { n: [campeões] }, leva: [nomes] } }.
  // Nada é sugerido a partir disso. Sem mudança, devolve a comp do guia.
  const lerMeus = () => { try { const m = JSON.parse(localStorage.getItem('o-meus')); return m && typeof m === 'object' ? m : {}; } catch { return {}; } };
  const itensDe = n => { const c = T.comps.filter(c => c.itens[n]?.length).sort((a, b) => 'SABCD'.indexOf(a.tier || 'D') - 'SABCD'.indexOf(b.tier || 'D'))[0]; return c ? c.itens[n].slice(0, 3) : []; };
  // A comp do guia e a alterada pela pessoa contam em separado.
  const chave = c => c.id + (c.prontos ? '*' : '');
  function minha(c) {
    const m = c && lerMeus()[c.id], ns = m?.niveis || {}, certo = us => Array.isArray(us) && us.length && us.every(u => porNome.has(u?.nome) && u.linha >= 1 && u.linha <= 4 && u.coluna >= 1 && u.coluna <= 7); if (!c || !Object.values(ns).some(certo)) return c;
    const l = porNivel(c), fim = c.fases.final.length, topo = Math.max(0, ...Object.keys(ns).map(Number).filter(n => n >= fim && certo(ns[n])));
    const prontos = l.map(x => certo(ns[x.n]) ? { n: x.n, quando: x.quando, us: ns[x.n], meu: true, ...(topo ? { final: x.n >= topo } : {}) } : topo && x.n > topo ? { ...x, us: ns[topo], meu: true, final: true, sobra: false } : topo ? { ...x, final: false } : x);
    const final = topo ? ns[topo] : c.fases.final, itens = { ...c.itens }; for (const n of Array.isArray(m.leva) ? m.leva : []) if (!itens[n]?.length && itensDe(n).length) itens[n] = itensDe(n);
    const com = [...new Set(final.map(u => u.nome))].filter(n => T.codigos[n]).slice(0, 10);
    return { ...c, guia: c, prontos, itens, fases: { ...c.fases, final }, ...(topo ? { codigo: '02' + com.map(n => T.codigos[n]).join('').padEnd(30, '0') + 'TFTSet' + T.set } : {}) };
  }
  const noNivel = (c, nv) => { const l = porNivel(c); return nv ? l.filter(x => x.n <= nv).pop() || l[0] : l.find(x => x.final); };
  // O tabuleiro com um botão por nível.
  const mapa = (c, nv, mudar) => { const x = noNivel(c, nv); return [el('div', { class: 'nvs', role: 'group', 'aria-label': 'Nível' }, porNivel(c).map(y => el('button', { type: 'button', 'aria-pressed': y.n === x.n, title: y.final ? 'Time final' : 'Time do nível ' + y.n, onclick: () => mudar(y.n) }, el('b', {}, 'Nv ' + y.n), el('small', {}, y.quando || (y.final ? 'Final' : ' '))))),
    tabuleiro(x.us, null, c), el('p', { class: 'nota nota-nv' }, x.meu ? 'Time alterado por você.' : x.sobra ? `O guia fecha o time com ${x.us.length} campeões. No nível ${x.n}, complete com a melhor peça que você tiver.` : x.final ? 'Time final, nas casas do guia consultado.' : x.casas ? 'Time deste nível é sugestão nossa. As casas são as do time final.' : x.nossa ? 'Time e posição deste nível são sugestão nossa.' : 'Campeões do guia. A posição é sugestão nossa.')]; };
  const FASES = { early: 'Early', mid: 'Mid', final: 'Final' };
  const AVISO = 'Guia TFT não é endossado pela Riot Games e não reflete as visões ou opiniões da Riot Games nem de qualquer pessoa oficialmente envolvida na produção ou gestão das propriedades da Riot Games. Riot Games e todas as propriedades associadas são marcas comerciais ou marcas registradas da Riot Games, Inc.';
  return { nivelAug, buscarAug, LIBERA, chave, minha, lerMeus, itensDe, liberarDe, cartoesLiberar, liberar, quemLiberar, trava, comoLiberar, tanque, normais, vagas, comArtefato, trocas, nomeCondicao, LETRAS, RARIDADES, letras, letraAug, selo, comSelo, especiais, aprimoramentos, aug, nomeAug, textoAug, T, el, cor, porNome, nomeItem, nomeTrait, retrato, calcularTraits, tabuleiro, traits, item, icone, itens, porComponente, componentes, arte, iconeAug, icTrait, dica, splash, loja, niveis, porNivel, noNivel, mapa, plano, FASES, AVISO };
})();
