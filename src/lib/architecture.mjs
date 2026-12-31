import { diagrams } from './diagrams.mjs';

const ids = 'ABCDEFGH';
const label = {
  input: 'Source',
  edge: 'Edge',
  cpu: 'CPU',
  gpu: 'GPU',
  io: 'Output',
  gate: 'Policy',
  human: 'Review',
  fail: 'Recovery',
  store: 'State',
};
const number = (i) => String(i + 1).padStart(2, '0');

// On small screens the four columns become four rows. The HTML buttons and
// the two layers of connectors share these centers, so text stays selectable.
function centers(id, mobile) {
  const i = ids.indexOf(id),
    col = i % 4,
    row = Math.floor(i / 4);
  return mobile ? [95 + row * 218, 62 + col * 132] : [126 + col * 300, 75 + row * 158];
}

function wires(c, mobile, escape) {
  const [w, h] = mobile ? [161, 88] : [200, 92];
  const lines = c.edges
    .map(([edge, text]) => {
      const [x, y] = centers(edge[0], mobile),
        [u, v] = centers(edge[1], mobile);
      const dx = Math.sign(u - x),
        dy = Math.sign(v - y);
      const pair = c.edges.some(([other]) => other === edge[1] + edge[0]);
      const shift = pair ? (edge[0] < edge[1] ? 12 : -12) : 0;
      let x1, y1, x2, y2;
      if (!dy) {
        x1 = x + (dx * w) / 2;
        x2 = u - dx * (w / 2 + 3);
        y1 = y2 = y + shift;
      } else if (!dx) {
        y1 = y + (dy * h) / 2;
        y2 = v - dy * (h / 2 + 3);
        x1 = x2 = x + shift;
      } else if (mobile) {
        const off = Math.abs(v - y) > 150 ? 36 : 13;
        x1 = x + (dx * w) / 2;
        x2 = u - dx * (w / 2 + 3);
        y1 = y + dy * off;
        y2 = v - dy * off;
      } else {
        const off = Math.abs(u - x) > 350 ? 83 : 46;
        x1 = x + dx * off;
        x2 = u - dx * off;
        y1 = y + (dy * h) / 2;
        y2 = v - dy * (h / 2 + 3);
      }
      const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      const alt = c.failEdges.includes(edge);
      const caption =
        mobile || pair
          ? ''
          : '<text x="' +
            (x1 + x2) / 2 +
            '" y="' +
            ((y1 + y2) / 2 + 5) +
            '">' +
            escape(text) +
            '</text>';
      return (
        '<g data-wire="' +
        edge +
        '" class="' +
        (alt ? 'lab-alt' : 'lab-normal') +
        '"><path d="M' +
        x1 +
        ' ' +
        y1 +
        'L' +
        x2 +
        ' ' +
        y2 +
        '"/><polygon transform="translate(' +
        x2 +
        ' ' +
        y2 +
        ') rotate(' +
        angle.toFixed(2) +
        ')" points="0,0 -11,-5 -11,5"/>' +
        caption +
        '</g>'
      );
    })
    .join('');
  return (
    '<svg aria-hidden="true" class="lab-wire ' +
    (mobile ? 'lab-narrow' : 'lab-wide') +
    '" viewBox="0 0 ' +
    (mobile ? '408 520' : '1152 308') +
    '">' +
    lines +
    '</svg>'
  );
}

function nodes(c, e) {
  return c.nodes
    .map(([kind, name, desc], j) => {
      const id = ids[j],
        [x, y] = centers(id, false),
        [m, n] = centers(id, true);
      const pos =
        '--x:' + x / 11.52 + '%;--y:' + y / 3.08 + '%;--m:' + m / 4.08 + '%;--n:' + n / 5.2 + '%';
      return (
        '<button type="button" class="lab-node lab-' +
        kind +
        '" data-node="' +
        id +
        '" data-note="' +
        e(desc) +
        '" style="' +
        pos +
        '" aria-pressed="false" title="' +
        e(desc) +
        '"><small>' +
        id +
        ' / ' +
        label[kind] +
        '</small><strong>' +
        e(name) +
        '</strong></button>'
      );
    })
    .join('');
}

function slider(input, j) {
  const [name, val, lo, hi, step, unit] = input;
  return (
    '<label><span>' +
    name +
    ' <output>' +
    val +
    ' ' +
    unit +
    '</output></span><input type="range" data-index="' +
    j +
    '" data-unit="' +
    unit +
    '" min="' +
    lo +
    '" max="' +
    hi +
    '" step="' +
    step +
    '" value="' +
    val +
    '" aria-label="' +
    name +
    ' ' +
    unit +
    '"></label>'
  );
}

function mermaid(c) {
  return [
    'flowchart TD',
    ...c.nodes.map(([kind, name], j) => '  ' + ids[j] + '["' + name + ' (' + label[kind] + ')"]'),
    ...c.edges.map(
      ([edge, cap]) =>
        '  ' + edge[0] + (c.failEdges.includes(edge) ? ' -.->|' : ' -->|') + cap + '| ' + edge[1],
    ),
  ].join('\n');
}

function controls(c, e) {
  return (
    '<div class="lab-controls"><button data-action="step">Trace path</button><button data-action="fault" aria-pressed="false">' +
    e(c.incident) +
    '</button><button data-action="reset">Reset</button></div>'
  );
}

function sizing(c, e) {
  return (
    '<details class="lab-calc lab-dynamic"><summary>Capacity &amp; cost</summary><div class="lab-inside"><div class="lab-load"><span data-load-label></span>' +
    [1, 10, 100]
      .map((m) => '<button data-load="' + m + '" aria-pressed="' + (m === 1) + '">' + m + '×</button>')
      .join('') +
    '<button data-action="defaults">Reset</button></div><div class="lab-outputs" aria-live="polite"></div><div class="lab-sliders">' +
    c.inputs.map(slider).join('') +
    '</div><p class="lab-math"></p><p class="lab-tip"></p><small>Illustrative inputs in USD. ' +
    e(c.limits) +
    '</small></div></details>'
  );
}

function replayPanel() {
  const rows = [
    ['Routine per wave', 11, 1, 60, 1, 'jobs'],
    ['Workers', 2, 2, 8, 1, 'active'],
    ['Service time', 4, 1, 10, 1, 's/job'],
    ['Urgent target', 6, 2, 30, 1, 's'],
  ];
  return (
    '<details class="lab-replay lab-dynamic"><summary>Replay the hospital queue</summary><div class="lab-inside"><p>Ten simulated one-minute waves. Routine jobs arrive together and one urgent job follows a second later. Each worker finishes its current job before taking another. The reserved policy sets one worker aside for urgent work.</p><div class="lab-sliders">' +
    rows.map(slider).join('') +
    '</div><div data-queue aria-live="polite"></div><small>Times include waiting and service. p95 is the nearest-rank 95th percentile. This independent simulation excludes network transfer, model loading and hardware faults.</small></div></details>'
  );
}

function one(c, i, e) {
  const refs = c.refs.map(([name, url]) => '<a href="' + e(url) + '">' + e(name) + ' ↗</a>').join('');
  return (
    '<article class="lab-case" id="' +
    c.slug +
    '" data-path="' +
    c.paths[0] +
    '" data-fault="' +
    c.paths[1] +
    '" data-scale="' +
    e(c.scales) +
    '">' +
    '<div class="lab-kicker">' +
    number(i) +
    ' / ' +
    e(c.area) +
    ' &nbsp;·&nbsp; ' +
    e(c.name) +
    '</div><h2>' +
    e(c.title) +
    '</h2><p class="lab-intro">' +
    e(c.intro) +
    '</p>' +
    '<div class="lab-frame">' +
    controls(c, e) +
    '<div class="lab-graph">' +
    wires(c, false, e) +
    wires(c, true, e) +
    nodes(c, e) +
    '</div>' +
    '<div class="lab-key"><span>Flow</span><span>Alternate route</span><span class="lab-dynamic">Select a block to inspect it</span></div>' +
    '<div class="lab-readout" aria-live="polite"><h3>' +
    e(c.pat) +
    '</h3><p>' +
    e(c.design) +
    '</p></div></div>' +
    '<div class="lab-notes"><div><h3>What can go wrong</h3><p>' +
    e(c.risk) +
    '</p></div><div><h3>' +
    e(c.incident) +
    '</h3><p class="lab-failure">' +
    e(c.failure) +
    '</p></div></div>' +
    (c.slug === 'hospital-gpu-pool' ? replayPanel() : '') +
    sizing(c, e) +
    '<details><summary>Hardware &amp; scaling</summary><div class="lab-inside"><p>' +
    e(c.hw) +
    '</p><p>' +
    e(c.scale) +
    '</p></div></details>' +
    '<details><summary>How to test it</summary><div class="lab-inside"><p>' +
    e(c.bench) +
    '</p><div class="lab-refs">' +
    refs +
    '</div></div></details>' +
    '<details><summary>Mermaid source</summary><div class="lab-inside"><pre>' +
    e(mermaid(c)) +
    '</pre><button class="lab-dynamic" data-action="save">Download .mmd</button></div></details>' +
    '<div class="lab-end"><a href="#' +
    diagrams[(i + 1) % diagrams.length].slug +
    '">Next / ' +
    e(diagrams[(i + 1) % diagrams.length].name) +
    ' →</a></div></article>'
  );
}

export function renderLab(e) {
  const links = diagrams
    .map((c, i) => '<a href="#' + c.slug + '"><span>' + number(i) + '</span>' + e(c.name) + '</a>')
    .join('');
  const options = diagrams
    .map((c, i) => '<option value="' + c.slug + '">' + number(i) + ' · ' + e(c.name) + '</option>')
    .join('');
  return (
    '<link rel="stylesheet" href="/hub/architecture.css"><main id="main-content" class="hub-container lab" data-architecture>' +
    '<div class="lab-heading"><a href="/#projects" class="text-link">← Projects</a><h1>Architecture Lab</h1><p>Ten interactive systems. Follow the data, interrupt the flow or size the hardware.</p></div>' +
    '<div class="lab-layout"><nav aria-label="Architecture designs" class="lab-index">' +
    links +
    '</nav><select aria-label="Choose a design" class="lab-select">' +
    options +
    '</select>' +
    '<div class="lab-content">' +
    diagrams.map((c, i) => one(c, i, e)).join('') +
    '<p class="lab-disclaimer">Illustrative architectures for learning. All workloads, deadlines and costs are examples. These designs have not been validated for clinical, flight or financial decisions.</p></div></div></main>'
  );
}
