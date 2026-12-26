// Sponsor cards: clicking any sponsor logo (a.sl) opens a short profile card
// instead of leaving the page. Cmd/Ctrl/middle-click still opens the website.
(function () {
  var S = {
    'fetchai.svg':    ['Title partner', 'Fetch.ai builds tools for autonomous AI agents, including the uAgents framework and Agentverse, where agents are built, discovered and connected.'],
    'databricks.svg': ['Sponsor partner', 'The Data and AI company. Its Data Intelligence Platform helps organisations build and deploy AI on their own data.'],
    'janestreet.svg': ['Sponsor partner', 'A global quantitative trading firm and liquidity provider, known for its technology-driven approach to markets.'],
    'vlge.svg':       ['Sponsor partner', 'VLGE builds AI-ready datasets from 3D digital twins and human behaviour, used to train and evaluate physical AI systems.'],
    'anna.png':       ['Sponsor partner', 'A business account and tax app for UK small businesses and freelancers, handling invoices, expenses and tax returns.'],
    'tpp-logo.png':   ['Sponsor partner', 'A UK health technology company whose clinical software, SystmOne, is used by healthcare providers across the NHS.'],
    'adaption.svg':   ['Technical partner', 'Adaption Labs is building adaptive AI that keeps learning after deployment: efficient models for any industry or language.'],
    'amass.svg':      ['Technical partner', 'Amass turns papers, patents, trials and regulatory records into scientific intelligence that is cited back to its sources.'],
    'rosebud.png':    ['Technical partner', 'Rosebud AI lets anyone make and play games just by describing them, with its AI game-building assistant, Rosie.'],
    'boxlite.svg':    ['Technical partner', 'BoxLite gives AI agents secure, hardware-isolated sandboxes and a micro cloud to run code, browsers and desktops.']
  };
  var WHITE = { 'janestreet.svg': 1, 'vlge.svg': 1, 'anna.png': 1, 'tpp-logo.png': 1 };

  var css = document.createElement('style');
  css.textContent =
    '.spd{background:#17181d;color:#ececf1;border:1px solid #2f3039;border-radius:12px;padding:26px 28px 28px;width:min(440px,calc(100vw - 32px));max-width:none;font:inherit}' +
    '.spd::backdrop{background:rgba(0,0,0,.6)}' +
    '.spd .spd-top{display:flex;align-items:center;justify-content:space-between;gap:16px}' +
    '.spd .spd-logo{height:30px;width:auto;max-width:230px;object-fit:contain}.spd .spd-logo.w{filter:brightness(0) invert(1)}' +
    '.spd .spd-x{background:none;border:0;color:#9a9aa8;font-size:24px;line-height:1;cursor:pointer;padding:4px 6px}.spd .spd-x:hover{color:#fff}' +
    '.spd .spd-tier{margin:22px 0 8px;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#9a9aa8}' +
    '.spd .spd-text{margin:0 0 22px;font-size:16px;line-height:1.65}' +
    '.spd .spd-go{display:inline-block;border:1px solid #a9a4ff;color:#a9a4ff;padding:9px 16px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;text-decoration:none}' +
    '.spd .spd-go:hover{background:rgba(169,164,255,.1)}';
  document.head.appendChild(css);

  var d = document.createElement('dialog');
  d.className = 'spd';
  d.setAttribute('aria-labelledby', 'spd-name');
  d.innerHTML = '<div class="spd-top"><img class="spd-logo" alt=""><button class="spd-x" type="button" aria-label="Close">&times;</button></div>' +
    '<p class="spd-tier"></p><h2 id="spd-name" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></h2>' +
    '<p class="spd-text"></p><a class="spd-go" target="_blank" rel="noopener">Visit website &#8599;</a>';
  document.body.appendChild(d);
  d.querySelector('.spd-x').onclick = function () { d.close(); };
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); // click outside the card

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.sl');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !d.showModal) return;
    var img = a.querySelector('img'), file = img.getAttribute('src').split('/').pop(), info = S[file];
    if (!info) return;
    e.preventDefault();
    var name = img.alt.split(',')[0];
    var logo = d.querySelector('.spd-logo');
    logo.src = img.src; logo.className = 'spd-logo' + (WHITE[file] ? ' w' : '');
    d.querySelector('#spd-name').textContent = name;
    d.querySelector('.spd-tier').textContent = info[0];
    d.querySelector('.spd-text').textContent = info[1];
    var go = d.querySelector('.spd-go'); go.href = a.href; go.setAttribute('aria-label', 'Visit the ' + name + ' website');
    d.showModal();
  });
})();
