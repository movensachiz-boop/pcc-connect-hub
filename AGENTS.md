# Project rules
- Generate student invoices from preserved source-term records without changing enrolment; invoice numbers are deterministic per billing year, term and registration, and only the enrolment Fees row is billed.
- Preserve term-specific student JSON snapshots and fee assessments at rollover; remove students from the active register without deleting profiles or cascading financial/academic history.
- Use `academicHistory.ts` for paginated historical student reads and `AcademicTermSelect` for year-grouped term selection, so historical lists and documents share the same identities.
- Bank transaction display and search rules live in `src/lib/bankTransactions.ts`, shared with focused tests, so bank-only filtering and registration matching stay consistent.
- Store editable class display names separately from canonical form/stream keys and resolve them through `src/lib/classNames.ts`; this preserves fee rules, timetable assignments, and historical records.- Deleted classes are stored in the shared `deleted_classes` table and filtered in `TimetableContext` via `src/lib/deletedClasses.ts`, because the class list itself is per-device storage and would otherwise refill.
