# Project rules
- Bank transaction display and search rules live in `src/lib/bankTransactions.ts`, shared with focused tests, so bank-only filtering and registration matching stay consistent.
- Store editable class display names separately from canonical form/stream keys and resolve them through `src/lib/classNames.ts`; this preserves fee rules, timetable assignments, and historical records.