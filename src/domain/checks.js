'use strict';

// Individual readiness checks. Each check is a pure function of a
// normalized issue object (see readiness.js for the shape), so the
// whole engine is testable without Jira or the Forge runtime.

const PLACEHOLDER_WORDS = ['tbd', 'wip', 'todo:', 'lorem', 'asdf', 'test issue'];

function hasAcceptanceCriteria(issue, acLabel) {
  if (Array.isArray(issue.labels) && issue.labels.includes(acLabel)) return true;
  const desc = (issue.description || '').toLowerCase();
  return desc.includes('acceptance criteria') || desc.includes('given/when/then') || desc.includes('given / when / then');
}

const CHECKS = [
  {
    id: 'summary-quality',
    label: 'Summary is descriptive',
    hint: 'Write a summary of at least 10 characters without placeholder words.',
    test(issue) {
      const s = (issue.summary || '').trim();
      if (s.length < 10) return { pass: false, detail: 'Summary is too short.' };
      const lower = s.toLowerCase();
      if (PLACEHOLDER_WORDS.some((w) => lower.includes(w))) {
        return { pass: false, detail: 'Summary still contains placeholder wording.' };
      }
      return { pass: true, detail: 'Summary reads like a real piece of work.' };
    },
  },
  {
    id: 'description',
    label: 'Description explains the work',
    hint: 'Add a description of at least 40 characters: context, goal, scope.',
    test(issue) {
      const d = (issue.description || '').trim();
      if (d.length < 40) return { pass: false, detail: `Description is ${d.length} characters (min 40).` };
      return { pass: true, detail: 'Description is substantive.' };
    },
  },
  {
    id: 'acceptance-criteria',
    label: 'Acceptance criteria present',
    hint: 'Add acceptance criteria to the description, or apply the configured label.',
    test(issue, config) {
      return hasAcceptanceCriteria(issue, config.acLabel)
        ? { pass: true, detail: 'Acceptance criteria found.' }
        : { pass: false, detail: 'No acceptance criteria found.' };
    },
  },
  {
    id: 'estimate',
    label: 'Estimated (story points)',
    hint: 'Estimate the issue in story points before it enters a release.',
    test(issue) {
      return typeof issue.storyPoints === 'number' && issue.storyPoints > 0
        ? { pass: true, detail: `Estimated at ${issue.storyPoints} points.` }
        : { pass: false, detail: 'No story point estimate.' };
    },
  },
  {
    id: 'assignee',
    label: 'Has an assignee',
    hint: 'Assign an owner.',
    test(issue) {
      return issue.assignee
        ? { pass: true, detail: `Assigned to ${issue.assignee}.` }
        : { pass: false, detail: 'Unassigned.' };
    },
  },
  {
    id: 'due-date',
    label: 'Has a due date',
    hint: 'Set a due date aligned with the target release.',
    test(issue) {
      return issue.dueDate
        ? { pass: true, detail: `Due ${issue.dueDate}.` }
        : { pass: false, detail: 'No due date set.' };
    },
  },
  {
    id: 'blockers-resolved',
    label: 'No open blockers',
    hint: 'Resolve or unlink the issues blocking this one.',
    test(issue) {
      const open = (issue.blockers || []).filter((b) => !b.resolved);
      return open.length === 0
        ? { pass: true, detail: 'Nothing blocks this issue.' }
        : { pass: false, detail: `Blocked by ${open.map((b) => b.key).join(', ')}.` };
    },
  },
  {
    id: 'subtasks-done',
    label: 'Subtasks completed',
    hint: 'Finish the remaining subtasks.',
    test(issue) {
      const st = issue.subtasks || { total: 0, done: 0 };
      if (st.total === 0) return { pass: true, detail: 'No subtasks.' };
      return st.done >= st.total
        ? { pass: true, detail: `All ${st.total} subtasks done.` }
        : { pass: false, detail: `${st.done}/${st.total} subtasks done.` };
    },
  },
];

module.exports = { CHECKS, hasAcceptanceCriteria };
