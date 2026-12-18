# InternHub Test Report

## Automated tests
- Command: `npx jest`
- Result: 2 test suites passed, 11 tests passed
- Covers: date validation, URL validation, offline task plan, deadline calculation
- Type check: `npx tsc --noEmit` (0 errors)

## Manual test cases

| ID | Area | Steps | Expected | Result |
|---|---|---|---|---|
| TC01 | Onboarding | Open app first time | 3 slides, Get Started opens Login | Pass |
| TC02 | Login | Wrong email and short password | Red validation errors | Pass |
| TC03 | Login | intern@demo.com / 123456 | Intern tabs open | Pass |
| TC04 | Role access | mentor@demo.com / 123456 | Mentor tabs open | Pass |
| TC05 | Add Task | Empty form, past date | Validation errors | Pass |
| TC06 | Add Task | Valid task | Task saved and visible to interns | Pass |
| TC07 | Submit Work | Invalid link | Link error | Pass |
| TC08 | Submit Work | Valid link and note | Status becomes Submitted | Pass |
| TC09 | Approve | Mentor approves submission | Status becomes Done | Pass |
| TC10 | API | Edit db.json while app is open | App updates within 10 seconds | Pass |
| TC11 | Error handling | Wrong API address | Error screen with Retry button | Pass |
| TC12 | Offline | Stop API, add task | Task saved, offline banner shows | Pass |
| TC13 | Sync | Start API again | Pending changes sync, banner clears | Pass |
| TC14 | Notification | Profile, test notification | Notification appears | Pass |
| TC15 | AI | Task Details, AI Task Helper | Plan card appears | Pass (offline plan shown, AI key invalid) |
| TC16 | AI offline | AI server stopped, tap helper | Offline suggestion plan | Pass |
| TC17 | Release | Install APK on phone | App works as above | |