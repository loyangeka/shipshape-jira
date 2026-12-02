'use strict';

// Readiness trend: dated snapshots of a version report, plus a simple
// and honest forecast derived from them. Pure functions only — the
// storage side lives in src/trend-store.js and the wiring in
// src/resolvers.js. The forecast never invents precision: with fewer
// than two snapshots on different days it reports "collecting".

function snapshotOf(report, dateISO) {
  return {
    date: dateISO, // YYYY-MM-DD
    total: report.total,
    readyCount: report.readyCount,
    avgScore: report.avgScore,
  };
}

// Append a snapshot, replacing any existing snapshot for the same day
// (one point per day keeps the trend readable), sorted, capped.
function appendSnapshot(history, snap, cap = 30) {
  const list = Array.isArray(history) ? history.filter((p) => p && p.date) : [];
  const rest = list.filter((p) => p.date !== snap.date);
  return [...rest, snap]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .slice(-cap);
}

function daysBetween(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

// Forecast from the first-to-last ready-count slope. Statuses:
// ready | on-track | stalled | collecting | no-data.
function forecast(history) {
  const pts = Array.isArray(history) ? history : [];
  if (pts.length === 0) return { status: 'no-data', points: 0 };
  const last = pts[pts.length - 1];
  if (last.total > 0 && last.readyCount >= last.total) {
    return { status: 'ready', points: pts.length, daysToReady: 0 };
  }
  if (pts.length < 2) return { status: 'collecting', points: pts.length };
  const first = pts[0];
  const span = daysBetween(first.date, last.date);
  if (span <= 0) return { status: 'collecting', points: pts.length };
  const readyPerDay = (last.readyCount - first.readyCount) / span;
  const scorePerDay = (last.avgScore - first.avgScore) / span;
  const remaining = last.total - last.readyCount;
  if (readyPerDay <= 0) {
    return {
      status: 'stalled',
      points: pts.length,
      readyPerDay: round2(readyPerDay),
      scorePerDay: round2(scorePerDay),
      remaining,
    };
  }
  return {
    status: 'on-track',
    points: pts.length,
    readyPerDay: round2(readyPerDay),
    scorePerDay: round2(scorePerDay),
    daysToReady: Math.ceil(remaining / readyPerDay),
    remaining,
  };
}

module.exports = { snapshotOf, appendSnapshot, daysBetween, forecast };
