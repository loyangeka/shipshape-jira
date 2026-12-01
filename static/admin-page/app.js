(async function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'block';
  const CHECK_IDS = ['summary-quality', 'description', 'acceptance-criteria', 'estimate',
    'assignee', 'due-date', 'blockers-resolved', 'subtasks-done'];
  const config = await window.ShipShape.invoke('getConfig', {});
  document.getElementById('minScore').value = config.minScore;
  document.getElementById('acLabel').value = config.acLabel;

  function fill(containerId, selected) {
    const box = document.getElementById(containerId);
    for (const id of CHECK_IDS) {
      const label = document.createElement('label');
      label.className = 'check';
      const input = document.createElement('input');
      input.type = 'checkbox'; input.value = id;
      input.checked = selected.includes(id);
      label.appendChild(input);
      label.appendChild(document.createTextNode(' ' + id));
      box.appendChild(label);
    }
  }
  fill('required', config.required || []);
  fill('disabled', config.disabled || []);

  function picked(containerId) {
    return [...document.querySelectorAll(`#${containerId} input:checked`)].map((i) => i.value);
  }
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await window.ShipShape.invoke('saveConfig', {
      minScore: Number(document.getElementById('minScore').value),
      acLabel: document.getElementById('acLabel').value.trim(),
      required: picked('required'),
      disabled: picked('disabled'),
    });
    document.getElementById('saved').textContent = 'Saved.';
  });
})();
