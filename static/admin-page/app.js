(async function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'flex';

  const CHECKS = [
    { id: 'summary-quality', name: 'Descriptive summary', sub: 'Summary is a real sentence, not a placeholder like "fix" or "task".' },
    { id: 'description', name: 'Substantive description', sub: 'Description explains the work (at least 40 characters).' },
    { id: 'acceptance-criteria', name: 'Acceptance criteria present', sub: 'Criteria in the description, or the configured label on the issue.' },
    { id: 'estimate', name: 'Story-point estimate', sub: 'The issue carries a non-zero estimate.' },
    { id: 'assignee', name: 'Has an assignee', sub: 'Somebody owns this issue.' },
    { id: 'due-date', name: 'Has a due date', sub: 'A due date aligned with the target release.' },
    { id: 'blockers-resolved', name: 'No open blockers', sub: 'No unresolved "is blocked by" links. The default required check.' },
    { id: 'subtasks-done', name: 'Subtasks completed', sub: 'Every subtask is done (issues without subtasks pass).' },
  ];

  const config = await window.ShipShape.invoke('getConfig', {});

  // Release gate: slider + number stay in sync
  const range = document.getElementById('minScoreRange');
  const num = document.getElementById('minScore');
  const note = document.getElementById('scoreNote');
  function syncScore(v, source) {
    const val = Math.max(0, Math.min(100, Number(v) || 0));
    if (source !== range) range.value = val;
    if (source !== num) num.value = val;
    note.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = 'Issues scoring below ' + val + ' are NOT READY';
    note.appendChild(b);
    note.appendChild(document.createTextNode(' — even when every required check passes.'));
  }
  range.addEventListener('input', () => syncScore(range.value, range));
  num.addEventListener('input', () => syncScore(num.value, num));
  syncScore(config.minScore != null ? config.minScore : 70);

  document.getElementById('acLabel').value = config.acLabel || 'acceptance-criteria';

  // Toggle rows
  function fill(containerId, selected) {
    const box = document.getElementById(containerId);
    for (const c of CHECKS) {
      const row = document.createElement('label');
      row.className = 'row' + (selected.includes(c.id) ? ' on' : '');

      const sw = document.createElement('span');
      sw.className = 'switch';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = c.id;
      input.checked = selected.includes(c.id);
      input.addEventListener('change', () => row.classList.toggle('on', input.checked));
      sw.appendChild(input);
      sw.appendChild(document.createElement('span')).className = 'track';

      const meta = document.createElement('span');
      meta.className = 'meta';
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = c.name;
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = c.sub;
      meta.appendChild(name);
      meta.appendChild(sub);

      row.appendChild(sw);
      row.appendChild(meta);
      box.appendChild(row);
    }
  }
  fill('required', config.required || []);
  fill('disabled', config.disabled || []);

  function picked(containerId) {
    return [...document.querySelectorAll('#' + containerId + ' input:checked')].map((i) => i.value);
  }

  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveBtn');
    const msg = document.getElementById('savedMsg');
    btn.disabled = true;
    btn.textContent = 'Saving…';
    try {
      await window.ShipShape.invoke('saveConfig', {
        minScore: Number(num.value),
        acLabel: document.getElementById('acLabel').value.trim(),
        required: picked('required'),
        disabled: picked('disabled'),
      });
      btn.classList.add('saved');
      btn.textContent = '✓ Saved';
      msg.textContent = 'Settings saved — new scores use these rules immediately.';
      setTimeout(() => {
        btn.classList.remove('saved');
        btn.textContent = 'Save settings';
        btn.disabled = false;
      }, 2200);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Save settings';
      msg.textContent = 'Saving failed — please try again.';
    }
  });
})();
