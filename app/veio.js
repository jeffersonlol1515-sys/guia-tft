// O que cada aprimoramento dá, lido do texto do próprio jogo: itens certos (fixos) e tipos de item que mudam de partida para partida.
// Só serve para abrir a busca certa embaixo do aprimoramento. Nada é lido da partida: quem diz o que veio é a pessoa.
window.VeioAug = ({ T, Nucleo, grupos, receita }) => {
  const simples = t => t.toLowerCase().replace(/ d[oae]s? /g, ' de ').replace(/[’']/g, "'").replace(/bastões/g, 'bastão').replace(/grandes/g, 'grande'), nomes = [...new Set([...T.componentes, ...Object.values(grupos).flatMap(g => g[1]), ...receita.keys()])].map(n => [simples(Nucleo.nomeItem(n)), n]).sort((a, b) => b[0].length - a[0].length), feito = new Map();
  const TIPOS = [['artefatos', /artefato/], ['radiantes', /radiante/], ['emblemas', /emblema/], ['prontos', /ite(m|ns)(\(ns\))? completo|item de tanque|baús? de item de sorte(?! radiante)|item recomendado/], ['componentes', /componente/]];
  function ler(k) {
    const r = { fixos: [], tipos: [], de: null, escolhe: [] };
    for (let f of Nucleo.textoAug(k).replace(/\((?!s\)|ns\))[^)]*\)/g, '').split(/(?<!G\.p\.C)(?<!máx)\.\s|[.!]?\n/)) {
      f = simples(' ' + f + ' '); if (!/receb|escolh|ganha|concede.. um componente/.test(f) || /tempor|sempre que constrói|boneco de treinamento|sempre darão|sempre concedem|equipados com um emblema|ao não escolher/.test(f)) continue;
      const a = f.match(/criado a partir de (.+)/); if (a) { const x = nomes.find(([n, id]) => T.componentes.includes(id) && a[1].includes(n)); r.de = x?.[1] || null; r.tipos.push('prontos'); continue; }
      // "Depois de…" promete para mais tarde: vira tipo para marcar quando vier, e não item certo
      const tarde = /^ *(após|depois|ao ficar|no nível|no estágio|na primeira vez)/.test(f); let t = f.slice(f.search(/receb|escolh|ganha|concede.. um componente/));
      for (const [n, id] of nomes) { const re = new RegExp('(?:(\\d+) (?:unidade\\(s\\) de )?)?' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^(\S+)/, '$1s?') + '(?![\\wà-ú])'), m = t.match(re); if (m) { t = t.replace(m[0], ' '); if (tarde) { const g = T.componentes.includes(id) ? 'componentes' : Object.keys(grupos).find(g => grupos[g][1].includes(id)); r.tipos.push(g || 'prontos'); } else for (let i = 0; i < (+m[1] || 1); i++) r.fixos.push(id); } }
      for (const [g, re] of TIPOS) if (re.test(t)) { r.tipos.push(g); if (/escolh|bigorna|baú/.test(f)) r.escolhe.push(g); }
    }
    r.tipos = [...new Set(r.tipos)]; return r;
  }
  return k => { if (!feito.has(k)) feito.set(k, ler(k)); return feito.get(k); };
};
