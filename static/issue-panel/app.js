(async function () {
  if (window.ShipShape.demoMode) document.getElementById('demoBanner').style.display = 'block';
  const data = await window.ShipShape.invoke('getReadiness', {});
  const ring = document.getElementById('ring');
  ring.textContent = data.score;
  ring.style.background = `conic-gradient(${data.ready ? '#36b37e' : '#ffab00'} ${data.score * 3.6}deg, #eae6ff 0deg)`;
  const verdict = document.getElementById('verdict');
  verdict.textContent = data.verdict;
  verdict.className = 'verdict ' + (data.ready ? 'ready' : 'notready');
  document.getElementById('issueKey').textContent = data.key + ' — readiness score';
  const ul = document.getElementById('checks');
  for (const c of data.checks) {
    const li = document.createElement('li');
    li.className = c.pass ? 'pass' : 'fail';
    li.innerHTML =
      (c.pass ? '✅ ' : '❌ ') + '<strong></strong>' +
      (c.required ? '<span class="req">REQUIRED</span>' : '') +
      '<div class="detail"></div>' +
      (c.pass ? '' : '<div class="hint"></div>');
    li.querySelector('strong').textContent = c.label;
    li.querySelector('.detail').textContent = c.detail;
    if (!c.pass) li.querySelector('.hint').textContent = 'Fix: ' + c.hint;
    ul.appendChild(li);
  }
})();
