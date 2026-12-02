(function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'flex';

  const LABELS = {
    'summary-quality': 'Descriptive summary',
    'description': 'Substantive description',
    'acceptance-criteria': 'Acceptance criteria',
    'estimate': 'Story-point estimate',
    'assignee': 'Assignee',
    'due-date': 'Due date',
    'blockers-resolved': 'Open blockers',
    'subtasks-done': 'Subtasks completed',
  };
  const label = (id) => LABELS[id] || id;

  const out = document.getElementById('out');
  const banner = document.getElementById('verdictBanner');
  const emptyBox = document.getElementById('empty');
  const errorBox = document.getElementById('error');
  const skel = document.getElementById('skel');
  const btn = document.getElementById('submitBtn');
  const spinner = document.getElementById('spinner');

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const versionName = document.getElementById('version').value.trim();
    if (!versionName) return;

    out.innerHTML = '';
    banner.style.display = 'none';
    emptyBox.style.display = 'none';
    errorBox.style.display = 'none';
    skel.style.display = 'block';
    btn.disabled = true;
    spinner.style.display = 'block';

    try {
      const r = await window.ShipShape.invoke('getVersionReport', { versionName });
      skel.style.display = 'none';
      btn.disabled = false;
      spinner.style.display = 'none';

      if (!r.total) {
        emptyBox.style.display = 'block';
        emptyBox.textContent =
          'No issues carry the fix version "' + versionName + '" in this project. ' +
          'Check the spelling against Project settings → Versions, and make sure issues have the Fix Version field set.';
        return;
      }

      // Verdict banner
      banner.className = 'verdict-banner ' + (r.releaseReady ? 'ok' : 'bad');
      banner.style.display = 'flex';
      banner.innerHTML =
        (r.releaseReady
          ? '<svg width="30" height="30" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#36B37E"/><path d="M8 12.5 10.8 15.2 16.2 9.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          : '<svg width="30" height="30" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#FF5630"/><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>') +
        '<div><div class="big"></div><div class="small"></div></div>';
      banner.querySelector('.big').textContent = r.releaseReady
        ? 'RELEASE READY — ' + (r.versionName || versionName)
        : 'NO — ' + (r.versionName || versionName) + ' is not release ready';
      banner.querySelector('.small').textContent = r.releaseReady
        ? 'All ' + r.total + ' issues pass the readiness rules. Ship it.'
        : r.notReadyCount + ' of ' + r.total + ' issues are not ready. The blockers below are what stands between this version and a green light.';

      // Stat cards
      const cards = el('div', 'cards');
      const stats = [
        { num: r.total, cap: 'Issues in version', cls: '' },
        { num: r.readyCount, cap: 'Ready', cls: 'green' },
        { num: r.notReadyCount, cap: 'Not ready', cls: 'red' },
        { num: r.avgScore, cap: 'Average score', cls: '' },
      ];
      stats.forEach((s, i) => {
        const c = el('div', 'card ' + s.cls);
        c.style.animationDelay = (i * 70) + 'ms';
        c.appendChild(el('div', 'num', String(s.num)));
        c.appendChild(el('div', 'cap', s.cap));
        cards.appendChild(c);
      });
      out.appendChild(cards);

      // Stacked readiness bar
      const stack = el('div', 'stack');
      const g = el('div'); g.style.background = '#36B37E'; g.style.width = '0%';
      const rd = el('div'); rd.style.background = '#FF5630'; rd.style.width = '0%';
      stack.appendChild(g); stack.appendChild(rd);
      out.appendChild(stack);
      const cap = el('div', 'stack-cap');
      cap.appendChild(el('span', null, r.readyCount + ' ready'));
      cap.appendChild(el('span', null, r.notReadyCount + ' not ready'));
      out.appendChild(cap);
      requestAnimationFrame(() => {
        g.style.width = (r.total ? (r.readyCount / r.total) * 100 : 0) + '%';
        rd.style.width = (r.total ? (r.notReadyCount / r.total) * 100 : 0) + '%';
      });

      // Top blockers
      if (r.topBlockers && r.topBlockers.length) {
        const sec = el('div', 'blockers');
        sec.appendChild(el('h3', null, 'Top blockers across this release'));
        const chips = el('div', 'chips');
        for (const b of r.topBlockers) {
          const chip = el('span', 'chip');
          chip.appendChild(document.createTextNode(label(b.id)));
          const n = el('span', 'n', '×' + b.count);
          chip.appendChild(n);
          chips.appendChild(chip);
        }
        sec.appendChild(chips);
        out.appendChild(sec);
      }

      // Issues table — problems first (display sort only)
      const sec = el('div', 'issues');
      sec.appendChild(el('h3', null, 'Issue by issue'));
      const table = el('table');
      const thead = el('thead');
      const htr = el('tr');
      ['Issue', 'Score', 'Verdict', 'What is missing'].forEach((h) => htr.appendChild(el('th', null, h)));
      thead.appendChild(htr);
      table.appendChild(thead);
      const tbody = el('tbody');
      const sorted = [...(r.issues || [])].sort((a, b) => a.score - b.score);
      sorted.forEach((i, idx) => {
        const tr = el('tr');
        tr.style.animationDelay = (idx * 50) + 'ms';
        tr.appendChild(el('td', 'key', i.key));

        const sc = el('td');
        const cell = el('div', 'scorecell');
        const bar = el('div', 'scorebar');
        const fill = el('div');
        fill.style.width = Math.max(0, Math.min(100, i.score)) + '%';
        fill.style.background = i.ready ? '#36B37E' : i.score >= 50 ? '#FFAB00' : '#FF5630';
        bar.appendChild(fill);
        cell.appendChild(bar);
        cell.appendChild(el('span', 'scoreval', String(i.score)));
        sc.appendChild(cell);
        tr.appendChild(sc);

        const vd = el('td');
        vd.appendChild(el('span', 'vpill ' + (i.ready ? 'ready' : 'notready'), i.verdict));
        tr.appendChild(vd);

        const ms = el('td');
        if (i.missing && i.missing.length) {
          const wrap = el('div', 'chips');
          for (const m of i.missing) wrap.appendChild(el('span', 'chip miss', label(m)));
          ms.appendChild(wrap);
        } else {
          ms.textContent = '—';
        }
        tr.appendChild(ms);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      sec.appendChild(table);
      out.appendChild(sec);
    } catch (err) {
      skel.style.display = 'none';
      btn.disabled = false;
      spinner.style.display = 'none';
      errorBox.style.display = 'block';
      errorBox.textContent = 'ShipShape could not build the report for "' + versionName + '". Try again, or check the app installation.';
    }
  });
})();
