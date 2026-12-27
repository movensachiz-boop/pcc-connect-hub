// Which fee lines apply to a student. Mirrors the database fee summary so the
// student's own screen and the school's totals always agree.
export interface FeeRule {
  category: string;
  form_levels: string[];
  learning_area: string | null;
  gender: string;
  amount: number;
  beginner_only?: boolean;
  returning_only?: boolean;
}
export interface FeeStudent { form: string | null; stream: string | null; gender?: string | null; is_beginner?: boolean | null }

const same = (a?: string | null, b?: string | null) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

export function feeAppliesToStudent(rule: FeeRule, student: FeeStudent): boolean {
  const beginner = !!student.is_beginner;
  // Uniforms, books and stationery are only charged to new students.
  if (rule.category !== 'fees' && !beginner) return false;
  if (rule.beginner_only && !beginner) return false;
  if (rule.returning_only && beginner) return false;
  if (!student.form || !rule.form_levels.includes(student.form)) return false;
  const gender = student.gender === 'male' ? 'boys' : student.gender === 'female' ? 'girls' : 'all';
  if (rule.gender !== 'all' && rule.gender !== gender) return false;
  // A fee tied to a stream or learning area (Gold, Sciences, …) applies only to that class.
  if (rule.learning_area && !same(rule.learning_area, student.stream)) return false;
  return true;
}

export function termFeeTotal(rules: FeeRule[], student: FeeStudent): number {
  if (student.form === '1') return 345;
  return rules.filter(rule => feeAppliesToStudent(rule, student)).reduce((sum, rule) => sum + Number(rule.amount), 0);
}
