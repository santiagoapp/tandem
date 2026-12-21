// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-journey.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document;
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ---- one feature of the reference product, from a complaint to a measured result
  const J = [
    [__(424), __(425), __(426),
      __(427),
      'Here are my notes from five interviews with freelancers. Group them into problems. For each, quote the lines that support it and say how many of the five mentioned it. Do not add anything that is not in the notes.',
      'Problem 1 (5 of 5): the money arrives days late\n  "I invoice on the 1st and can pay rent on the 6th, if I\'m lucky."\nProblem 2 (4 of 5): they cannot predict what will arrive\n  "The bank shows one rate and I get another."',
      __(428)],
    [__(429), __(430), __(431),
      __(432),
      'Here is my one-page spec for payment links paid in a dollar stablecoin. Act as a sceptical senior engineer. List what is ambiguous, what case is missing, and the three most likely reasons this ships and freelancers are not paid faster.',
      '1. "Paid" is undefined: seen on the chain, or final? After how many confirmations?\n2. Missing case: the client sends the wrong token, or uses the wrong network.\n3. Are you licensed to hold customers\' money in each country you serve?',
      __(433)],
    [__(434), __(435), __(436),
      __(437),
      'Constraints: one developer, about 2,000 invoices a month, existing Postgres, one low-fee chain. Give me two designs for detecting that an invoice was paid. For each: moving parts, what fails, monthly cost. Then recommend one.',
      'A. Our own watcher polls a node for transfers to our addresses. 1 moving part.\n   Fails: it dies and misses blocks, so it must resume from the last block processed.\nB. A third-party webhook service. Nothing to run.\n   Fails: their outage is yours; you still need a nightly check.\nRecommend A, plus a nightly comparison of ledger and chain.',
      __(438)],
    [__(439), __(440), __(441),
      __(442),
      'Read the invoices module. Plan slice 1 only: detect a stablecoin transfer to an invoice\'s address on the test network and mark the invoice paid after 12 confirmations. List files you will change, tests you will write, and anything unclear. Do not write code yet.',
      'Files: watcher/transfers.py (new), models/deposit.py (new), 1 migration\nTests: credits once · ignores other tokens · waits for confirmations · survives a restart\nUnclear: the token has 6 decimal places. Store amounts as whole units, not decimals?',
      __(443)],
    [__(444), __(445), __(446),
      __(447),
      'Write the four tests from the plan first and show me that they fail. Then implement until they pass. Do not modify the tests after I approve them. Use the local test chain. You have no access to real keys and must not ask for any.',
      'tests/test_watcher.py ... 4 failed (expected: not implemented)\n— approved —\nwatcher/transfers.py written\ntests/test_watcher.py ... 4 passed\n5 commits',
      __(448)],
    [__(449), __(450), __(451),
      __(452),
      'Review this diff as someone who has not seen the task. Focus on: crediting twice, crediting the wrong invoice, trusting a transfer before it is final, and keys or personal data in logs. Quote the line for each finding.',
      'HIGH  no unique key on (transaction hash, log index): re-reading a block credits twice\nHIGH  watcher.py:58 accepts any token named "USDC". Check the contract address, not the name\nLOW   no timeout on calls to the node',
      __(453)],
    [__(454), __(455), __(456),
      __(457),
      'Add a per-user flag for payment links, default off, and a per-invoice cap. Add an alert if the watcher falls more than 20 blocks behind. Write a short runbook: how to pause crediting, how to see what was credited, how to re-read a range of blocks safely.',
      'flag: users.payment_links_enabled (default false), cap: $500\nalert: watcher_lag_blocks > 20 for 5 min\nRUNBOOK.md: pause · inspect · re-read (safe: unique key on each transfer)',
      __(458)],
    [__(459), __(460), __(461),
      __(462),
      'Here are three weeks of invoices: paid by link, and paid by bank transfer. Compute the median time from "client pays" to "money usable" for each. What can I conclude, and what else could explain the difference?',
      'By link:  median 6 minutes   (84 invoices)\nBy bank:  median 4.1 days    (212 invoices)\nReal for those who used it. Caveats: clients chose how to pay, so the groups differ,\nand 31% of clients who were sent a link paid by bank anyway.',
      __(463)]
  ];
  D.journey = el => {
    let i = 0, timer = null;
    el.classList.add('journey');
    el.innerHTML = `${__(464)}${J.map((j, k) => `<li><button data-k="${k}"><i>${k + 1}</i><span>${j[0]}</span></button></li>`).join('')}${__(465)}`;
    const panel = el.querySelector('.jpanel'), out = el.querySelector('output');
    function draw() {
      const j = J[i];
      el.querySelectorAll('.jtrack button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      panel.innerHTML = `${__(474)}${[__(466), __(467), __(468), __(469), __(470), __(471), __(472), __(473)][i] || ''}${__(475)}${esc(j[2])}${__(476)}${esc(j[1].toLowerCase())}</h5><p>${esc(j[3])}${__(477)}${esc(j[4])}${__(478)}${esc(j[5])}${__(479)}${esc(j[6])}</p>`;
      out.textContent = `${i + 1} / ${J.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === J.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(480); }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.k) { stop(); i = +b.dataset.k; }
      const a = b.dataset.a;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(J.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === J.length - 1) i = 0;
        b.textContent = __(481);
        timer = setInterval(() => { if (i >= J.length - 1) { stop(); return; } i++; draw(); }, 6000);
      }
      draw();
    });
    draw();
    return stop;
  };
})();
}
