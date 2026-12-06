/**
 * The builder's draft answers, kept separately from the activity selection so that clearing or
 * changing one never silently rewrites the other. Versioned: a draft saved under another version
 * is set aside (kept under its own key) rather than reinterpreted.
 */
import { DRAFT_VERSION, type Answers, type ScreenId } from '../lib/trip-questions';
import { storageAvailable } from './trip';

const KEY = `site1.trip-draft.v${DRAFT_VERSION}`;
export type Draft = { v: number; id: string; answers: Answers; at: ScreenId; visited: ScreenId[]; updatedAt: number };

let memory: Draft | null = null;

function fresh(): Draft {
  const id = (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return { v: DRAFT_VERSION, id, answers: {}, at: 'selection', visited: [], updatedAt: Date.now() };
}

export function loadDraft(): Draft {
  if (!storageAvailable()) return (memory ??= fresh());
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Draft | null;
    if (d && d.v === DRAFT_VERSION && typeof d.answers === 'object' && d.answers) {
      return { ...fresh(), ...d, visited: Array.isArray(d.visited) ? d.visited : [] };
    }
  } catch { /* unreadable: start again */ }
  return fresh();
}

export function saveDraft(d: Draft) {
  d.updatedAt = Date.now();
  memory = d;
  if (!storageAvailable()) return;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* full: memory holds it for this page */ }
}

export function clearDraft() {
  memory = null;
  if (!storageAvailable()) return;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function hasDraft(): boolean {
  const d = loadDraft();
  return Object.keys(d.answers).length > 0;
}
