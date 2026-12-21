// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-extra2.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Algorithm lessons taught by animation, without code: what it does, what it costs, when to choose it.
(function () {
  const P = window.PATH, L = window.PATH_LABS, G = window.PATH_GLOSSARY;
  const st = P.stages.find(s => s.id === 'algorithms');
  const put = (after, lesson) => { const k = after ? st.lessons.findIndex(l => l.id === after) + 1 : 0; st.lessons.splice(k, 0, lesson); };
  const lab = (k, mode, title, steps, prompt, check) => { L['algorithms/' + k] = { mode, title, steps, prompt, check }; };
  const card = (name, does, cost, yes, no) => `<div class="acard"><h4>${name}${__(0)}${does}${__(1)}${cost}${__(2)}${yes}${__(3)}${no}</dd></dl></div>`;

  put('bigo', { id: 'choose', title: __(4), demo: 'chooser', body: `${__(5)}` });
  lab('choose', 'coach', __(6),
    [__(7), __(8), __(9)],
    `Quiz me on choosing algorithms. Give me one product requirement at a time, written the way a product manager would write it (no technical hints), for example "show suggestions as the user types a city name". I answer with: the algorithm or data structure, its cost, and one catch. Tell me if I'm right, then give the next one. Ten rounds, getting harder. Include two where the right answer is "a plain loop is fine at this size".`,
    __(10));

  put('window', { id: 'strings', title: __(11), demo: 'trie', more: [['editDist', '']], body: `${__(22)}${card(__(12), __(13), __(14), __(15), __(16))}${__(23)}${card(__(17), __(18), __(19), __(20), __(21))}${__(24)}` });
  lab('strings', 'spar', __(25),
    [__(26), __(27), __(28)],
    `${__(29)}`,
    __(30));

  put('paths', { id: 'sets', title: __(31), demo: 'unionFind', more: [['mst', '']], body: `${__(42)}${card(__(32), __(33), __(34), __(35), __(36))}${__(43)}${card(__(37), __(38), __(39), __(40), __(41))}${__(44)}` });
  lab('sets', 'build', __(45),
    [__(46), __(47), __(48)],
    `${__(49)}`,
    __(50));

  put('sets', { id: 'order', title: __(51), demo: 'topo', more: [['intervals', ''], ['queens', '']], body: `${__(67)}${card(__(52), __(53), __(54), __(55), __(56))}${__(68)}${card(__(57), __(58), __(59), __(60), __(61))}${__(69)}${card(__(62), __(63), __(64), __(65), __(66))}${__(70)}` });
  lab('order', 'adversary', __(71),
    [__(72), __(73), __(74)],
    `${__(75)}`,
    __(76));

  put('order', { id: 'scale', title: __(77), demo: 'bloom', more: [['ring', ''], ['merkle', ''], ['knn', '']], body: `${__(98)}${card(__(78), __(79), __(80), __(81), __(82))}
    ${card(__(83), __(84), __(85), __(86), __(87))}
    ${card(__(88), __(89), __(90), __(91), __(92))}
    ${card(__(93), __(94), __(95), __(96), __(97))}${__(99)}` });
  lab('scale', 'coach', __(100),
    [__(101), __(102), __(103)],
    `I think [product] uses [algorithm or structure from: B-tree, hash table, Bloom filter, consistent hashing, Merkle tree, LSM tree, HNSW, heap] for [purpose]. Here is the sentence from its documentation that made me think so: [paste].
Tell me if I've read it correctly. Then ask me two questions about what that choice means for me as a user of the product: what will be fast, what will be slow, and what setting I might need to tune.`,
    __(104));

  st.checklist.push(['map20', __(105)], ['trieuf', __(106)],
    ['greedyproof', __(107)], ['approx', __(108)]);
  st.quiz.push({ id: 'q7', q: __(109), opts: [__(110), __(111), __(112), __(113)], a: 1, why: __(114) },
    { id: 'q8', q: __(115), opts: [__(116), __(117), __(118), __(119)], a: 1, why: __(120) },
    { id: 'q9', q: __(121), opts: [__(122), __(123), __(124), __(125)], a: 0, why: __(126) },
    { id: 'q10', q: __(127), opts: [__(128), __(129), __(130), __(131)], a: 1, why: __(132) });

  [[__(133), __(134), 'algorithms'],
    [__(135), __(136), 'algorithms'],
    [__(137), __(138), 'algorithms'],
    [__(139), __(140), 'algorithms'],
    [__(141), __(142), 'algorithms'],
    [__(143), __(144), 'algorithms'],
    [__(145), __(146), 'algorithms'],
    [__(147), __(148), 'algorithms'],
    [__(149), __(150), 'algorithms'],
    [__(151), __(152), 'algorithms'],
    [__(153), __(154), 'algorithms']
  ].forEach(g => { if (!G.some(x => x[0].toLowerCase() === g[0].toLowerCase())) G.push(g); });
  { const K = x => ((x.match(/（([^）]+)）/) || [0, x])[1]).toLowerCase(); G.sort((a, b) => K(a[0]).localeCompare(K(b[0]))); }
})();

}
