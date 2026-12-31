// Capacity models use only the illustrative inputs displayed alongside each design.
const fmt = (v, p = 2) => v.toLocaleString('en-US', { maximumFractionDigits: p }),
  cash = (x, p = 2) =>
    (x < 0 ? '−' : '') +
    '$' +
    Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: p, minimumFractionDigits: p }),
  ceil = (x) => Math.ceil(x - 1e-10);
function calc(i, base, m = 1) {
  let [a, b, c, d, e, f] = base;
  a *= m;
  const res = (o, math, tip, warn = false) => ({ o, math, tip, warn });
  if (i === 'satellite-triage') {
    let raw = a * b,
      k = ceil((a * c) / 100),
      mb = k * b,
      rate = (0.8 * d) / 8,
      capacity = rate * e,
      sec = mb / rate,
      passes = ceil(mb / capacity),
      t = f + sec / 60,
      full = Math.floor(capacity / b + 1e-9);
    return res(
      [
        ['Priority volume', fmt(mb) + ' MB'],
        ['Per contact', fmt(capacity) + ' MB'],
        ['Raw buffer', fmt((raw * 3) / 1000) + ' GB'],
        ['Booking floor', cash(90 * passes, 0)],
      ],
      fmt(a) +
        ' scenes × ' +
        b +
        ' MB = ' +
        fmt(raw) +
        ' MB. Round up to ' +
        fmt(k) +
        ' priority scenes. ' +
        d +
        ' Mb/s × 0.8 ÷ 8 × ' +
        e +
        ' s = ' +
        fmt(capacity) +
        ' MB. At least ' +
        fmt(passes) +
        ' contact(s) at $90 each, assuming resumable transfers.',
      'One pass fits ' +
        fmt(full) +
        ' complete scenes. ' +
        (passes > 1
          ? 'The priority set spills into later passes. Request the pass calendar before quoting arrival.'
          : 'Wait plus priority transfer takes ' +
            fmt(t) +
            ' min. ' +
            (t > 10 ? 'The target is missed.' : 'Allow ' + fmt(10 - t) + ' min for other stages.')) +
        ' New arrivals can displace old data.',
      passes > 1 || t > 10,
    );
  }
  if (i === 'surgical-video') {
    let cadence = 1000 / b,
      load = (b * c) / 10,
      lag = c + d,
      gb = (3840 * 2160 * 3) / 1e6;
    return res(
      [
        ['Per frame', fmt(cadence) + ' ms'],
        ['GPU load', fmt(load) + '%'],
        ['Planned age', fmt(lag) + ' ms'],
        ['Fleet per hour', cash(a * f)],
      ],
      '1,000 ÷ ' +
        b +
        ' fps = ' +
        fmt(cadence) +
        ' ms between frames. ' +
        c +
        ' + ' +
        d +
        ' = ' +
        fmt(lag) +
        ' ms planned age. Three RGB buffers take ' +
        fmt(3 * gb) +
        ' MB per room. Raw input is ' +
        fmt((gb * b) / 1000) +
        ' GB/s per room.',
      (load >= 100
        ? 'The GPU has no spare frame capacity. Shed overlays. '
        : lag > e
          ? 'The age estimate exceeds the limit. Use the clean feed. '
          : 'Check tail latency and clean-feed changeover in hardware. ') +
        fmt(a) +
        ' independent rooms at ' +
        cash(f) +
        '/h each. Model workspaces and display hardware are additional.',
      load >= 100 || lag > e,
    );
  }
  if (i === 'hospital-gpu-pool') {
    let busy = (a * b) / 60,
      active = ceil(busy / (c / 100)),
      pool = active + 1,
      cost = pool * d,
      free = 20 - e - f;
    return res(
      [
        ['Active GPUs', fmt(active, 0)],
        ['With spare', fmt(pool, 0)],
        ['Hourly pool', cash(cost)],
        ['Per study', cash(cost / (60 * a), 4)],
      ],
      fmt(a) +
        ' studies/min × ' +
        b +
        ' GPU-s ÷ 60 = ' +
        fmt(busy, 3) +
        ' busy GPUs. Divide by ' +
        fmt(c / 100) +
        ' and round up to ' +
        active +
        '. Add one spare. 24 − 4 − ' +
        e +
        ' − ' +
        f +
        ' = ' +
        fmt(free) +
        ' GiB remaining per worker.',
      free < 0
        ? 'The model mix exceeds usable memory. The compute-only estimate is infeasible. Re-profile a smaller working set.'
        : 'Five dedicated units cost ' +
            cash(5 * d) +
            '/h. ' +
            (pool < 5
              ? 'The pool saves ' + cash((5 - pool) * d) + '/h. '
              : pool === 5
                ? 'There is no hardware saving. '
                : 'The pool exceeds that price. ') +
            'A device count alone cannot prove an urgent deadline. Test queueing and residency.',
      free < 0 || pool >= 5,
    );
  }
  if (i === 'shadow-migration') {
    let extra = a * c * d + e,
      gain = a * (b - c),
      days = gain > 1e-10 ? ceil(extra / gain) : null;
    return res(
      [
        ['Dual run per day', cash(a * (b + c))],
        ['Extra to migrate', cash(extra)],
        ['Saved per day', cash(gain)],
        ['Payback after switch', days === null ? 'None' : fmt(days) + ' days'],
      ],
      fmt(a) +
        ' cases × ' +
        cash(c) +
        ' × ' +
        d +
        ' days + ' +
        cash(e, 0) +
        ' = ' +
        cash(extra) +
        ' incremental spend. ' +
        fmt(a) +
        ' × (' +
        cash(b) +
        ' − ' +
        cash(c) +
        ') = ' +
        cash(gain) +
        '/day. Storage for three records per case is ' +
        fmt((3 * a * d * f) / 1000) +
        ' GB.',
      days === null
        ? 'Operating savings cannot recover the up-front spend. Document another benefit or stop.'
        : 'Earliest modeled break-even is day ' +
            fmt(d + days) +
            ' from the start of shadowing. Cost alone cannot authorize the switch.',
      !days,
    );
  }
  if (i === 'pricing-surrogate') {
    let fast = a * (1 - b / 100),
      audit = (fast * c) / 100,
      slow = (a * b) / 100 + audit,
      workers = ceil((slow * d) / 650),
      g = ceil(fast / 500),
      cost = workers * e + g * f,
      old = ceil((a * d) / 650) * e;
    return res(
      [
        ['Reference rate', fmt(slow) + '/s'],
        ['CPU workers', fmt(workers)],
        ['GPU replicas', fmt(g)],
        ['Per 1,000', cash(cost / (3.6 * a), 4)],
      ],
      fmt((a * b) / 100) +
        ' fallbacks + ' +
        fmt(audit) +
        ' sampled estimates = ' +
        fmt(slow) +
        ' reference jobs/s. Round up ' +
        fmt(slow) +
        ' × ' +
        d +
        ' ms ÷ 650. ' +
        fmt(workers * 2) +
        ' MiB covers one job per worker.',
      'Hybrid ' +
        cash(cost) +
        '/h versus ' +
        cash(old) +
        '/h for reference only. ' +
        (cost >= old
          ? 'Reconsider the surrogate on cost grounds. '
          : 'Check exposure-weighted error before counting savings. ') +
        (c === 0 ? 'No accepted cases are audited.' : 'Stress the fallback fraction at 50%.'),
      cost >= old || c === 0,
    );
  }
  if (i === 'fraud-scoring') {
    let cores = ceil((a * e) / 700),
      gb = (c * d) / 500,
      hour = cores * 0.2 + gb * 0.03 + 4 / 24,
      t = e + f;
    return res(
      [
        ['Cache misses', fmt((a * (100 - b)) / 100) + '/s'],
        ['Payload copies', fmt(gb, 3) + ' GB'],
        ['CPU cores', fmt(cores)],
        ['Per million', cash((hour * 1e6) / (a * 3600), 3)],
      ],
      fmt(a) +
        ' × ' +
        e +
        ' ms ÷ 700, rounded up, gives ' +
        fmt(cores) +
        ' cores. ' +
        c +
        ' million × ' +
        d +
        ' bytes × 2 = ' +
        fmt(gb, 3) +
        ' GB. ' +
        cash(hour, 3) +
        '/h covers CPU, feature payload and the daily GPU refresh.',
      'Illustrative path time is ' +
        fmt(t) +
        ' ms including transport. ' +
        (t >= 10
          ? 'There is no headroom under 10 ms. '
          : 'Only ' + fmt(10 - t) + ' ms remain for jitter and queuing. ') +
        'Replay misses and measure p99 directly.',
      t >= 10,
    );
  }
  if (i === 'flight-simulation') {
    let time = a / b + c,
      mem = (Math.min(a, d) * e) / 2 ** 20,
      upper = -Math.expm1(Math.log(0.05) / a) * 1e6;
    return res(
      [
        ['Run time', fmt(time) + ' s'],
        ['Chunk state', fmt(mem) + ' MiB'],
        ['95% upper bound', fmt(upper, 3) + ' ppm'],
        ['Cost per run', cash((time * f) / 3600, 5)],
      ],
      fmt(a) +
        ' paths ÷ ' +
        fmt(b) +
        '/s + ' +
        c +
        ' s = ' +
        fmt(time) +
        ' s. ' +
        fmt(ceil(a / d)) +
        ' chunks. With zero events, 1 − 0.05^(1/N) gives ' +
        fmt(upper, 3) +
        ' events per million as the one-sided upper bound.',
      (upper > 10
        ? 'Zero events still allow a rate above ten per million. '
        : 'The bound is below ten per million under these assumptions. ') +
        'Check independence and model validity. Timings and billing are illustrative.',
      upper > 10,
    );
  }
  if (i === 'aircraft-twin') {
    let rate = b * c * 4 * 1.25,
      mb = (rate * d * 60) / 1e6,
      alerts = (a * 10 * e) / 100,
      h = (alerts * f) / 60,
      cost = h * 60 + (a * b * 36000 * 0.25 * 0.1) / 1e6;
    return res(
      [
        ['Buffer per aircraft', fmt(mb) + ' MB'],
        ['Reviews per day', fmt(alerts)],
        ['Review hours/day', fmt(h)],
        ['Daily subtotal', cash(cost)],
      ],
      b +
        ' samples/s × ' +
        c +
        ' channels × 4 bytes × 1.25 = ' +
        fmt(rate) +
        ' B/s per aircraft. ' +
        fmt(a * 10) +
        ' flight-hours × ' +
        e +
        ' ÷ 100 = ' +
        fmt(alerts) +
        ' expected reviews per day. Labor costs ' +
        cash(h * 60) +
        '/day.',
      (h > 6
        ? 'A six-hour review shift is short by ' +
          fmt(h - 6) +
          ' h. Investigate alert quality and staffing. '
        : 'Review demand fits the assumed shift on average. Check burst days. ') +
        'Fleet traffic at acquisition rate is ' +
        fmt((rate * a * 8) / 1e6, 3) +
        ' Mb/s before replay.',
      h > 6,
    );
  }
  if (i === 'proof-verification') {
    let g = ceil(a / 6),
      rate = c / b,
      k = ceil((a * b) / 0.75),
      cost = k * 0.12 + g * f;
    return res(
      [
        ['Existing checks/s', fmt(rate)],
        ['CPU target', fmt(k) + ' cores'],
        ['Active check RAM', fmt(k * e) + ' GiB'],
        ['Per accepted proof', cash(cost / ((3600 * a * d) / 100), 4)],
      ],
      fmt(a) +
        ' proposals/s × ' +
        b +
        ' s ÷ 0.75 rounds up to ' +
        fmt(k) +
        ' cores. ' +
        fmt(g) +
        ' GPU workers plus the target checkers cost ' +
        cash(cost) +
        '/h. Expected accepted candidates = ' +
        fmt((a * d) / 100, 3) +
        '/s.',
      (a >= rate
        ? 'The existing pool has no headroom. Queue growth before throttling is about ' +
          fmt(Math.max(0, a - rate)) +
          '/s. '
        : k > c
          ? 'The existing pool falls short of the utilization target. '
          : 'The existing pool meets the average target. ') + 'Measure cost per unique goal separately.',
      k > c,
    );
  }
  if (i !== 'experiment-design') throw Error('No capacity model for ' + i);
  let s = a * b,
    cost = (s * c) / 3600,
    total = cost * e,
    net = d - total;
  return res(
    [
      ['Time per round', fmt(s) + ' s'],
      ['Chunk payload', fmt((Math.min(a, 256) * f) / 1024) + ' MiB'],
      ['Study compute', cash(total)],
      ['Net if one saved', cash(net)],
    ],
    fmt(a) +
      ' settings × ' +
      b +
      ' GPU-s × ' +
      e +
      ' rounds ÷ 3,600 × ' +
      cash(c) +
      '/h = ' +
      cash(total) +
      '. Avoiding one ' +
      cash(d, 0) +
      ' run gives ' +
      cash(net) +
      ' before engineering cost.',
    'Break-even requires ' +
      fmt(ceil(total / d)) +
      ' avoided physical run(s). ' +
      (net > 0
        ? 'Test whether the policy actually avoids a run at equal decision quality.'
        : 'One avoided run cannot generate a positive return. Compare a smaller search.'),
    net <= 0,
  );
}

function replay(routine = 11, workers = 2, duration = 4) {
  let input = [];
  for (let wave = 0; wave < 10; wave++) {
    for (let j = 0; j < routine; j++) input.push({ t: wave * 60, u: false });
    input.push({ t: wave * 60 + 1, u: true });
  }
  function run(batch, k, policy) {
    let waiting = [],
      free = Array(k).fill(0),
      done = [],
      index = 0,
      clock = 0;
    while (index < batch.length || waiting.length) {
      let slot = free.indexOf(Math.min(...free)),
        now = Math.max(clock, free[slot], waiting.length ? 0 : batch[index].t);
      clock = now;
      while (index < batch.length && batch[index].t <= now) waiting.push(batch[index++]);
      let j = policy ? waiting.findIndex((t) => t.u) : 0;
      let job = waiting.splice(Math.max(0, j), 1)[0];
      if (now < job.t) throw Error('time travel');
      free[slot] = now + duration;
      done.push({
        urgent: job.u,
        start: now,
        arrival: job.t,
        delay: free[slot] - job.t,
        wait: now - job.t,
      });
    }
    return done;
  }
  let data = [
    run(input, workers, false),
    run(input, workers, true),
    [
      ...run(
        input.filter((x) => x.u),
        1,
        false,
      ),
      ...run(
        input.filter((x) => !x.u),
        workers - 1,
        false,
      ),
    ],
  ];
  return data.map((jobs, i) => {
    let tail = (u, q, attr = 'delay') => {
      let list = jobs
        .filter((x) => x.urgent === u)
        .map((x) => x[attr])
        .sort((x, y) => x - y);
      return list[Math.ceil(list.length * q) - 1];
    };
    return {
      policy: ['FIFO', 'Urgent first', 'One reserved'][i],
      urgent: tail(true, 0.95),
      routine: tail(false, 0.95),
      max: tail(false, 1, 'wait'),
      count: jobs.length,
    };
  });
}

// Enhance the server-rendered diagrams without sending browser state off-site.
const lab = document.querySelector('[data-architecture]');

function startLab(root) {
  const articles = [...root.querySelectorAll('.lab-case')];
  const links = [...root.querySelectorAll('.lab-index a')];
  const menu = root.querySelector('.lab-select');
  const init = new Set();
  function activate(scroll) {
    const item = articles.find((el) => '#' + el.id === location.hash) || articles[0];
    if (!init.has(item)) {
      enhance(item);
      init.add(item);
    }
    articles.forEach((el) => {
      el.hidden = item !== el;
    });
    links.forEach((link) => {
      if (link.hash === '#' + item.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    menu.value = item.id;
    if (scroll) root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  menu.addEventListener('change', () => {
    location.hash = menu.value;
  });
  window.addEventListener('hashchange', () => activate(true));
  activate(articles.some((el) => '#' + el.id === location.hash));
  root.classList.add('is-live');
}

function enhance(article) {
  const find = (sel) => article.querySelector(sel);
  const graph = find('.lab-graph');
  const summary = find('.lab-readout');
  const title = summary.querySelector('h3');
  const body = summary.querySelector('p');
  const intro = [title.textContent, body.textContent];
  const fault = find('[data-action="fault"]');
  const step = find('[data-action="step"]');
  const incident = [fault.textContent, find('.lab-failure').textContent];
  const nodes = [...graph.querySelectorAll('[data-node]')];
  let interrupted = false;
  let index = -1;
  function trace(selected) {
    const route = interrupted ? article.dataset.fault : article.dataset.path;
    const prefix = index >= 0 ? route.slice(0, index + 1) : interrupted ? route : '';
    const choice = selected || nodes.find((node) => node.dataset.node === route[index]);
    graph.classList.toggle('has-path', Boolean(prefix));
    article.classList.toggle('has-fault', interrupted);
    graph
      .querySelectorAll('[data-wire]')
      .forEach((w) => w.classList.toggle('lit', prefix.includes(w.dataset.wire)));
    for (const node of nodes) {
      node.classList.toggle('lit', prefix.includes(node.dataset.node));
      node.setAttribute('aria-pressed', String(node === choice));
    }
    fault.setAttribute('aria-pressed', String(interrupted));
    fault.textContent = interrupted ? 'Restore flow' : incident[0];
    step.textContent =
      index < 0
        ? 'Trace path'
        : index === route.length - 1
          ? 'Replay'
          : 'Next ' + (index + 2) + '/' + route.length;
    const info = choice
      ? [choice.querySelector('strong').textContent, choice.dataset.note]
      : interrupted
        ? incident
        : intro;
    title.textContent = info[0];
    body.textContent = info[1];
  }
  step.addEventListener('click', () => {
    index = (index + 1) % (interrupted ? article.dataset.fault : article.dataset.path).length;
    trace();
  });
  fault.addEventListener('click', () => {
    interrupted = !interrupted;
    index = -1;
    trace();
  });
  find('[data-action="reset"]').addEventListener('click', () => {
    interrupted = false;
    index = -1;
    trace();
  });
  for (const node of nodes)
    node.addEventListener('click', () => {
      index = -1;
      trace(node);
    });
  find('[data-action="save"]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([find('pre').textContent], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = article.id + '.mmd';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const panel = find('.lab-calc');
  const controls = panel.querySelectorAll('[data-load]');
  let scale = 1;
  function calculate() {
    const values = readInputs(panel);
    const result = calc(article.id, values, scale);
    find('[data-load-label]').textContent = fmt(values[0] * scale) + ' ' + article.dataset.scale;
    controls.forEach((button) =>
      button.setAttribute('aria-pressed', String(+button.dataset.load === scale)),
    );
    const metrics = result.o.map(([key, value]) => {
      const el = document.createElement('span');
      el.textContent = key;
      const amount = document.createElement('b');
      amount.textContent = value;
      el.appendChild(amount);
      return el;
    });
    find('.lab-outputs').replaceChildren(...metrics);
    find('.lab-math').textContent = result.math;
    find('.lab-tip').textContent = result.tip;
    find('.lab-tip').classList.toggle('warn', result.warn);
  }
  controls.forEach((button) =>
    button.addEventListener('click', () => {
      scale = +button.dataset.load;
      calculate();
    }),
  );
  find('[data-action="defaults"]').addEventListener('click', () => {
    panel.querySelectorAll('input').forEach((input) => {
      input.value = input.defaultValue;
    });
    scale = 1;
    calculate();
  });
  panel.addEventListener('input', calculate);
  calculate();

  const simulation = find('.lab-replay');
  if (simulation) {
    function refresh() {
      const [routine, workers, duration, target] = readInputs(simulation);
      const rows = replay(routine, workers, duration);
      const body = rows
        .map(
          (row) =>
            '<tr><td>' +
            row.policy +
            '</td><td class="' +
            (row.urgent <= target ? 'ok' : 'miss') +
            '">' +
            row.urgent +
            ' s ' +
            (row.urgent <= target ? '✓' : '×') +
            '</td><td>' +
            row.routine +
            ' s</td><td>' +
            row.max +
            ' s</td></tr>',
        )
        .join('');
      const n = rows.filter((row) => row.urgent <= target).length;
      find('[data-queue]').innerHTML =
        '<table><thead><tr><th>Policy</th><th>Urgent p95</th><th>Routine p95</th><th>Max routine wait</th></tr></thead><tbody>' +
        body +
        '</tbody></table><p class="lab-tip">' +
        n +
        ' of 3 policies meet the ' +
        target +
        ' s urgent target. Reserving a worker changes routine p95 from ' +
        rows[1].routine +
        ' s to ' +
        rows[2].routine +
        ' s compared with urgent-first service.</p>';
    }
    simulation.addEventListener('input', refresh);
    refresh();
  }
}
function readInputs(parent) {
  return [...parent.querySelectorAll('input[type="range"]')].map((el) => {
    el.closest('label').querySelector('output').textContent = fmt(+el.value) + ' ' + el.dataset.unit;
    return +el.value;
  });
}

if (lab) startLab(lab);
