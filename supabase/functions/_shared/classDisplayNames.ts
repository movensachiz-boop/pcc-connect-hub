export interface ClassDisplayName { form: string; stream: string; display_name: string }
const classKey = (form: string | number | null | undefined, stream: string | null | undefined) =>
  `${String(form ?? '').replace(/^form\s*/i, '').trim().toLowerCase()}|${String(stream ?? '').trim().toLowerCase()}`;

export function resolveDisplayName(rows: ClassDisplayName[], form: string | number | null | undefined, stream: string | null | undefined, fallback: string): string {
  return rows.find(row => classKey(row.form, row.stream) === classKey(form, stream))?.display_name ?? fallback;
}