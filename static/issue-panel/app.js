(async function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'flex';

  const CIRC = 238.76; // 2 * pi * 38
  const ICON_PASS =
    '<svg class="ic" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#36B37E"/>' +
    '<path d="M8 12.5 10.8 15.2 16.2 9.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_FAIL =
    '<svg class="ic" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#FF5630"/>' +
    '<path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const ICON_WRENCH =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M14.7 6.3a4.4 4.4 0 0 1 5.9-4L18.3 4.6l1.4 3.4 2.3 2.3a4.4 4.4 0 0 1-5.7 5.9L8 24.4a2.1 2.1 0 0 1-3-3l8.2-8.2a4.4 4.4 0 0 1 1.5-6.9Z" fill="#BF2600" transform="scale(0.92)"/></svg>';

  function countUp(el, target, ms) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  try {
    const data = await window.ShipShape.invoke('getReadiness', {});
    const checks = data.checks || [];
    const passed = checks.filter((c) => c.pass).length;

    // Score ring + number
    const arc = document.getElementById('ringArc');
    arc.setAttribute('stroke', data.ready ? 'url(#gradOk)' : 'url(#gradBad)');
    requestAnimationFrame(() => {
      arc.style.strokeDashoffset = String(CIRC * (1 - Math.max(0, Math.min(100, data.score)) / 100));
    });
    countUp(document.getElementById('scoreNum'), data.score, 1100);

    // Verdict + meta
    const verdict = document.getElementById('verdict');
    verdict.textContent = data.verdict;
    verdict.className = 'pill ' + (data.ready ? 'ready' : 'notready');
    document.getElementById('issueKey').textContent = data.key;
    document.getElementById('sub').textContent = data.ready
      ? 'Every readiness rule passes for this issue. It can ship with the release.'
      : 'This issue is not release-ready yet. Fix the failing checks below.';

    // Progress
    const fill = document.getElementById('progressFill');
    fill.style.background = data.ready ? '#36B37E' : '#FFAB00';
    requestAnimationFrame(() => { fill.style.width = (checks.length ? (passed / checks.length) * 100 : 0) + '%'; });
    document.getElementById('passCount').textContent = passed + ' of ' + checks.length + ' checks passing';
    document.getElementById('minScoreCap').textContent = 'Score ' + data.score + ' / 100';

    // Veto banner: a required check failed
    const failedRequired = checks.filter((c) => c.required && !c.pass);
    if (failedRequired.length) {
      const veto = document.getElementById('veto');
      veto.style.display = 'flex';
      document.getElementById('vetoText').textContent =
        ' ' + failedRequired.map((c) => c.label).join(', ') +
        ' is a required check — the verdict stays NOT READY no matter how high the score climbs.';
    }

    // Check rows
    const ul = document.getElementById('checks');
    ul.innerHTML = '';
    checks.forEach((c, idx) => {
      const li = document.createElement('li');
      li.className = 'check' + (c.pass ? '' : ' fail');
      li.style.animationDelay = (idx * 60) + 'ms';
      li.innerHTML = (c.pass ? ICON_PASS : ICON_FAIL) + '<div class="body"></div>';
      const body = li.querySelector('.body');

      const label = document.createElement('div');
      label.className = 'label';
      label.appendChild(document.createTextNode(c.label));
      if (c.required) {
        const chip = document.createElement('span');
        chip.className = 'req';
        chip.textContent = 'REQUIRED';
        label.appendChild(chip);
      }
      body.appendChild(label);

      const detail = document.createElement('div');
      detail.className = 'detail';
      detail.textContent = c.detail || '';
      body.appendChild(detail);

      if (!c.pass && c.hint) {
        const hint = document.createElement('div');
        hint.className = 'hint';
        hint.innerHTML = ICON_WRENCH + '<div></div>';
        const hintText = hint.querySelector('div');
        const b = document.createElement('b');
        b.textContent = 'Fix: ';
        hintText.appendChild(b);
        hintText.appendChild(document.createTextNode(c.hint));
        body.appendChild(hint);
      }
      ul.appendChild(li);
    });
  } catch (err) {
    const ul = document.getElementById('checks');
    ul.innerHTML = '';
    const box = document.getElementById('error');
    box.style.display = 'block';
    box.textContent = 'ShipShape could not score this issue. Open the issue again, or check the app installation.';
    document.getElementById('verdict').textContent = 'ERROR';
    document.getElementById('sub').textContent = '';
  }
})();
