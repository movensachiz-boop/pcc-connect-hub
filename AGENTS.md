# Project rules
- Generate student invoices from preserved source-term records without changing enrolment; invoice numbers are deterministic per billing year, term and registration, and only the enrolment Fees row is billed.
- Preserve term-specific student JSON snapshots and fee assessments at rollover; remove students from the active register without deleting profiles or cascading financial/academic history.
- Use `academicHistory.ts` for paginated historical student reads and `AcademicTermSelect` for year-grouped term selection, so historical lists and documents share the same identities.
- Bank transaction display and search rules live in `src/lib/bankTransactions.ts`, shared with focused tests, so bank-only filtering and registration matching stay consistent.
- Cashier bank detail reads use RLS with the caller-checked `has_bank_payment` helper for linked profiles and bank-only inventory access; staff may read their own role so guards recognise them without granting role management.
- Store editable class display names separately from canonical form/stream keys and resolve them through `src/lib/classNames.ts`; this preserves fee rules, timetable assignments, and historical records.- Deleted classes are stored in the shared `deleted_classes` table and filtered in `TimetableContext` via `src/lib/deletedClasses.ts`, because the class list itself is per-device storage and would otherwise refill.
- Past-term classes return through `import_class_from_term` without changing snapshots; confirmed current-term bank payment triggers can restore linked students individually, preserving class keys and deleted-class markers, so receipt posting and restoration are atomic.

- Fee credits are derived by the term-ordered `get_student_fee_credit` ledger and consumed by the fee-summary RPC; `feeCredit.ts` handles paged UI reads, preserving receipts and archived assessments.
