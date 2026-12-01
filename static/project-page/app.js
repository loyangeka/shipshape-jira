(function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'block';
  const out = document.getElementById('out');
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const versionName = document.getElementById('version').value.trim();
    out.textContent = 'Loading…';
    const r = await window.ShipShape.invoke('getVersionReport', { versionName });
    const blockers = r.topBlockers.map((b) => `${b.id} ×${b.count}`).join(', ') || 'none';
    const rows = r.issues.map((i) =>
      `<tr><td>${i.key}</td><td>${i.score}</td>` +
      `<td class="${i.ready ? 'ready' : 'notready'}">${i.verdict}</td>` +
      `<td>${i.missing.join(', ') || '—'}</td></tr>`).join('');
    out.innerHTML =
      `<div class="cards">
         <div class="card"><b>${r.total}</b>issues</div>
         <div class="card"><b>${r.readyCount}</b>ready</div>
         <div class="card"><b>${r.notReadyCount}</b>not ready</div>
         <div class="card"><b>${r.avgScore}</b>avg score</div>
         <div class="card"><b>${r.releaseReady ? 'YES' : 'NO'}</b>release ready</div>
       </div>
       <p><strong>Top blockers:</strong> ${blockers}</p>
       <table><tr><th>Issue</th><th>Score</th><th>Verdict</th><th>Missing</th></tr>${rows}</table>`;
  });
})();
