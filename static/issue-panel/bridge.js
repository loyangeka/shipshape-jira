// ShipShape bridge shim (identical copy ships in every resource folder).
// Production: `npm run build:bridge` bundles bridge.prod.js, which sets
// window.__forgeBridgeInvoke from the real @forge/bridge `invoke`.
// Local preview: without the bundle, invoke() serves labeled demo data
// so the UI can be eyeballed with any static file server.
(function () {
  const demo = {
    getReadiness: {
      key: 'DEMO-101', score: 62, ready: false, verdict: 'NOT READY',
      missingRequired: [],
      missing: ['acceptance-criteria', 'due-date'],
      checks: [
        { id: 'summary-quality', label: 'Summary is descriptive', pass: true, required: false, detail: 'Summary reads like a real piece of work.' },
        { id: 'description', label: 'Description explains the work', pass: true, required: false, detail: 'Description is substantive.' },
        { id: 'acceptance-criteria', label: 'Acceptance criteria present', pass: false, required: false, hint: 'Add acceptance criteria to the description, or apply the configured label.', detail: 'No acceptance criteria found.' },
        { id: 'estimate', label: 'Estimated (story points)', pass: true, required: false, detail: 'Estimated at 5 points.' },
        { id: 'assignee', label: 'Has an assignee', pass: true, required: false, detail: 'Assigned to Demo User.' },
        { id: 'due-date', label: 'Has a due date', pass: false, required: false, hint: 'Set a due date aligned with the target release.', detail: 'No due date set.' },
        { id: 'blockers-resolved', label: 'No open blockers', pass: true, required: true, detail: 'Nothing blocks this issue.' },
        { id: 'subtasks-done', label: 'Subtasks completed', pass: true, required: false, detail: 'All 3 subtasks done.' },
      ],
    },
    getVersionReport: {
      versionName: '1.4.0', total: 3, readyCount: 2, notReadyCount: 1, avgScore: 78,
      releaseReady: false,
      topBlockers: [{ id: 'acceptance-criteria', count: 1 }, { id: 'due-date', count: 1 }],
      issues: [
        { key: 'DEMO-101', score: 62, ready: false, verdict: 'NOT READY', missing: ['acceptance-criteria', 'due-date'], checks: [] },
        { key: 'DEMO-102', score: 86, ready: true, verdict: 'READY', missing: [], checks: [] },
        { key: 'DEMO-103', score: 86, ready: true, verdict: 'READY', missing: [], checks: [] },
      ],
      trend: {
        points: [
          { date: '2026-11-28', total: 3, readyCount: 0, avgScore: 41 },
          { date: '2026-11-29', total: 3, readyCount: 1, avgScore: 52 },
          { date: '2026-11-30', total: 3, readyCount: 1, avgScore: 58 },
          { date: '2026-12-01', total: 3, readyCount: 2, avgScore: 71 },
          { date: '2026-12-02', total: 3, readyCount: 2, avgScore: 78 },
        ],
        forecast: { status: 'on-track', points: 5, readyPerDay: 0.5, scorePerDay: 9.25, daysToReady: 2, remaining: 1 },
      },
    },
    getConfig: { minScore: 70, acLabel: 'acceptance-criteria', required: ['blockers-resolved'], disabled: [], weights: {} },
    saveConfig: { minScore: 70, acLabel: 'acceptance-criteria', required: ['blockers-resolved'], disabled: [], weights: {} },
  };

  window.ShipShape = {
    demoMode: !window.__forgeBridgeInvoke,
    async invoke(name, payload) {
      if (window.__forgeBridgeInvoke) return window.__forgeBridgeInvoke(name, payload);
      await new Promise((r) => setTimeout(r, 150));
      if (name === 'saveConfig') return { ...demo.saveConfig, ...(payload || {}) };
      return demo[name];
    },
  };
})();
