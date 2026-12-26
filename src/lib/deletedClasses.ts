// Classes the school deleted on purpose. The list is shared through the
// database so a deleted class stays deleted on every device.
export interface DeletedClass { form: string; stream: string }
export interface ClassIdentity { form: number | string; stream?: string | null; learningArea?: string | null }

const norm = (value?: string | null) => String(value ?? '').trim().toLowerCase();

export const toDeletedClass = (cls: ClassIdentity): DeletedClass => ({
  form: String(cls.form).trim(),
  stream: norm(cls.learningArea || cls.stream),
});

export function isClassDeleted(list: DeletedClass[], cls: ClassIdentity): boolean {
  const form = String(cls.form).trim();
  const names = [norm(cls.learningArea), norm(cls.stream)].filter(Boolean);
  if (names.length === 0) return false;
  // Forms 5-6 are sometimes written by initial (S, C, A) and sometimes in full.
  const upper = Number(form) >= 5;
  return list.some(d => d.form === form && (
    names.includes(d.stream) ||
    (upper && names.some(n => (d.stream.length === 1 && n.charAt(0) === d.stream) || (n.length === 1 && d.stream.charAt(0) === n)))
  ));
}

// Older versions remembered deletions per device as ids such as "3gold".
export function parseLegacyDeletedId(id: string): DeletedClass | null {
  const m = String(id ?? '').trim().toLowerCase().match(/^([1-6])\s*(.+)$/);
  return m ? { form: m[1], stream: m[2].trim() } : null;
}

export interface RegisteredClass { form: string | number; stream: string }

/**
 * Streams a class picker may offer for a form: the classes on the Classes screen
 * plus the classes students are registered in, without the deleted ones.
 */
export function activeStreamsForForm(
  form: string | number,
  classes: ClassIdentity[],
  registered: RegisteredClass[],
  deleted: DeletedClass[],
): string[] {
  const formNumber = (value: string | number) => parseInt(String(value).replace(/\D/g, ''), 10);
  const fn = formNumber(form);
  if (!fn) return [];
  const upper = fn >= 5;
  const key = (stream: string) => (upper ? norm(stream).charAt(0) : norm(stream));
  const seen = new Map<string, string>();
  const add = (stream?: string | null) => {
    const value = String(stream ?? '').trim();
    if (!value || isClassDeleted(deleted, { form: fn, stream: value })) return;
    const k = key(value);
    // Keep the fullest spelling, e.g. "Sciences" over "S".
    if (!seen.has(k) || value.length > seen.get(k)!.length) seen.set(k, value);
  };
  for (const r of registered) if (formNumber(r.form) === fn) add(r.stream);
  for (const c of classes) if (formNumber(c.form) === fn && !seen.has(key(String((upper && c.learningArea) || c.stream || '')))) add((upper && c.learningArea) || c.stream);
  return [...seen.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
}
