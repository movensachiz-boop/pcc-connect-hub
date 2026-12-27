// Bringing a class from a past term back onto the current register.
import type { AcademicStudentRecord } from '@/lib/academicHistory';
import type { ClassDisplayName } from '@/lib/classNames';

export interface TermClassSummary { form: string; stream: string; formNumber: number; total: number; boys: number; girls: number }
export type ClassImportStatus = 'not-imported' | 'partly-imported' | 'already-imported';

const lower = (value?: string | null) => String(value ?? '').trim().toLowerCase();
const withoutForm = (value: string) => value.trim().replace(/^form\s*\d+\s*/i, '').trim();
const AREAS = ['Sciences', 'Commercials', 'Arts'];

/** Whether students saved in an old class are already on the current register. */
export function classImportStatus(total: number, currentRegisterCount: number): ClassImportStatus {
  if (total > 0 && currentRegisterCount >= total) return 'already-imported';
  if (currentRegisterCount > 0) return 'partly-imported';
  return 'not-imported';
}

/** Classes a past term's saved register holds, with their student counts. */
export function summariseTermClasses(records: AcademicStudentRecord[]): TermClassSummary[] {
  const map = new Map<string, TermClassSummary>();
  for (const r of records) {
    const formNumber = /^[1-6]$/.test(String(r.form ?? '').trim()) ? Number(r.form) : 0;
    if (!formNumber || !String(r.stream ?? '').trim()) continue;
    const key = `${r.form}|${r.stream}`;
    const row = map.get(key) ?? { form: r.form!, stream: r.stream!, formNumber, total: 0, boys: 0, girls: 0 };
    row.total++;
    if (r.gender === 'male') row.boys++;
    else if (r.gender === 'female') row.girls++;
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => a.formNumber - b.formNumber || a.stream.localeCompare(b.stream, undefined, { sensitivity: 'base' }));
}

/**
 * The class a typed name is saved under. A name that matches an existing class,
 * or the display name the school gave one, joins that class instead of creating
 * a second spelling, so its fee rules keep applying.
 */
export function resolveImportTarget(form: number | string, typed: string, knownStreams: string[], displayNames: ClassDisplayName[]): string {
  const name = typed.trim();
  const short = withoutForm(name) || name;
  if (Number(form) >= 5) {
    return AREAS.find(a => lower(a) === lower(short) || (short.length === 1 && lower(a).charAt(0) === lower(short))) ?? short;
  }
  const known = knownStreams.find(s => lower(s) === lower(short) || lower(s) === lower(name));
  if (known) return known;
  const named = displayNames.find(row => lower(row.form) === String(form) && (
    lower(row.display_name) === lower(name) || lower(withoutForm(row.display_name)) === lower(short)
  ));
  return named ? named.stream : short;
}
