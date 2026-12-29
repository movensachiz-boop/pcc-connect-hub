# Academic-year history
- [ ] Add bulk numbered invoices for 2026 Forms 1–3 only (exclude Forms 4–6), promoting Form 1→2, 2→3 and 3→4; retain registration numbers, omit streams, use fees only, and show Sciences $285 / Other $270 for promoted Form 3 students.
- [ ] Preserve term student snapshots and protect payment, attendance and exam history from student removal.
- [ ] Show archived student records and dashboard totals when selecting past terms, grouped by year.
- [ ] Verify 2027 changes do not alter Term 3 2026 records.

# Class-name editing
- [x] Open each class’s current student list with assessed fees, paid and outstanding amounts and payment-status counts; test paid and unpaid students.
# Selected security fixes
- [x] Restrict fee-requirement and academic-term reads to verified staff or linked students.
- [x] Verify unlinked denial, linked-student active fees, administrator access and Settings; re-scan confirms both selected findings absent.

- [x] Save class display names centrally without changing fees or assignments.
- [x] Apply names to bank responses, receipts, reports, IDs, and timetables.
- [x] Test name propagation and verify saving/reloading as a temporary administrator, downloaded PDF text, and 62 live bank learner records.

# Bank transaction list
- [x] Show a searchable, paged bank lookup list on the Dashboard, with results and linked student profiles; verified live pagination, registration search and profile opening as a temporary administrator; existing admin/developer log permissions retained.
- [x] Highlight bank lookup activity on student profiles separately from confirmed payments.
- [x] Automatically restore students with confirmed current-term bank payments, keeping assigned classes and allowing unassigned students; restored N1222X/W6953M, verified register/profile as a temporary administrator, passed rollback-only trigger checks and preserved all 1,852 term snapshots.
- [x] Show quiet bank-payment popups across staff screens without changing pages or taking focus; test fees, uniforms, duplicate prevention and staff-only subscriptions.
- [x] Allow every cashier to read bank-linked student details and bank uniform/trip payments, recognise their own role, and load all payment pages across terms; verified 173 real bank transactions as a temporary cashier.
- [x] Show a bank-only transaction list with student names and automatically linked registration numbers.
- [x] Add search by name, registration number, bank reference and receipt, and automatic refresh.
- [x] Verify filtering and matching (five tests passed; build OK).
- [x] Verify signed-in access using a temporary administrator; live bank learner lookup returned the edited class name.
# Fee corrections, uniform payments and classes (Dec 2026)
- [x] Fees: Form 1 $345, Form 2 $270, Form 3/4 Gold $285 (others $270), Form 5/6 Arts and Commercials $275, Sciences $285.
- [x] Show bank uniform and trip payments in student payment history, marked apart from school fees.
- [x] Rename Form 3 Gold, Yellow, Blue and Green to Lithium, Platinum, Silver and Emerald.
- [x] Deleted classes stay deleted instead of being refilled from the register.

# Student payment statements
- [x] Highlight fees and uniforms separately in the register, with clickable profiles.
- [x] Download all-term student payment history PDFs excluding deleted/voided transactions, regardless of the register's selected term.
- [x] Verify totals, profile access and PDF download using sample browser data; PDF rendered and inspected.

# Form 1 payment allocation
- [x] Cap current-term fees at $345 and allocate excess to uniforms in summaries, class lists, register and history; preserve receipts and past terms; allocation and class-list tests pass.

# Next-term fee credits
- [x] Carry excess fees for Forms 2/3/4/6 to the next term, preserving Forms 1/5, receipts and archived records.
- [x] Show next-term credit in class lists and student totals; verify allocation and bank registration coverage.
