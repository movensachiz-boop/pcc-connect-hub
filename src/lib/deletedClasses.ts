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
