import { resolveDisplayName, type ClassDisplayName } from '../../supabase/functions/_shared/classDisplayNames';
export type { ClassDisplayName } from '../../supabase/functions/_shared/classDisplayNames';

let names: ClassDisplayName[] = [];
export function setClassDisplayNames(rows: ClassDisplayName[]) { names = rows; }
export function getClassDisplayNames(): ClassDisplayName[] { return names; }
export function resolveClassName(form: string | number | null | undefined, stream: string | null | undefined, fallback: string): string {
  return resolveDisplayName(names, form, stream, fallback);
}

/** Resolve legacy document labels and timetable IDs without changing stored identifiers. */
export function displayClassLabel(label: string): string {
  const match = label.trim().match(/^(?:Form\s*)?(\d+)\s*(?:[—–-]\s*)?(.+)$/i);
  if (!match) return label;
  const stream = match[2].trim();
  const resolved = resolveClassName(match[1], stream, label);
  if (resolved !== label) return resolved;
  // A-level timetable IDs use S, C and A; full stream names remain the canonical keys.
  if (Number(match[1]) >= 5 && ['S', 'C', 'A'].includes(stream.toUpperCase())) {
    const area = { S: 'Sciences', C: 'Commercials', A: 'Arts' }[stream.toUpperCase()];
    return resolveClassName(match[1], area, label);
  }
  return label;
}