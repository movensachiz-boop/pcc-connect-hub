export interface ClassDisplayName { form: string; stream: string; display_name: string }

const key = (form: string | number | null | undefined, stream: string | null | undefined) =>
  `${String(form ?? '').replace(/^form\s*/i, '').trim().toLowerCase()}|${String(stream ?? '').trim().toLowerCase()}`;

let names: ClassDisplayName[] = [];
export function setClassDisplayNames(rows: ClassDisplayName[]) { names = rows; }
export function resolveClassName(form: string | number | null | undefined, stream: string | null | undefined, fallback: string): string {
  return names.find(row => key(row.form, row.stream) === key(form, stream))?.display_name ?? fallback;
}

/** Resolve legacy document labels and timetable IDs without changing stored identifiers. */
export function displayClassLabel(label: string): string {
  const match = label.trim().match(/^(?:Form\s*)?(\d+)\s*(?:[—–-]\s*)?(.+)$/i);
  if (!match) return label;
  const stream = match[2].trim();
  const row = names.find(row => key(row.form, row.stream) === key(match[1], stream));
  if (row) return row.display_name;
  // A-level timetable IDs use S, C and A; full stream names remain the canonical keys.
  if (Number(match[1]) >= 5 && ['S', 'C', 'A'].includes(stream.toUpperCase())) {
    const area = { S: 'Sciences', C: 'Commercials', A: 'Arts' }[stream.toUpperCase()];
    return resolveClassName(match[1], area, label);
  }
  return label;
}