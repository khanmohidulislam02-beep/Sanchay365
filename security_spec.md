# Security Specification — Sanchay 365

## 1. Data Invariants
1. Every document under `/users/{userId}`, `/users/{userId}/entries/{dayKey}`, and `/users/{userId}/languages/{langId}` belongs strictly to the authenticated, verified owner (`request.auth.uid == userId`).
2. `ownerId` and `createdAt` on `/users/{userId}` are immutable after creation.
3. `day` in `/users/{userId}/entries/{dayKey}` is strictly an integer/number between `1` and `365`, matching document ID format `day_1`..`day_365`.
4. `amount` is a finite non-negative number bounded to `<= 100000000` (preventing absurd values).
5. `note` is a string bounded to `<= 240` characters.
6. The built-in English language (`langId == 'en'`) is permanently locked and cannot be created, overwritten, or deleted in `/users/{userId}/languages/{langId}`.
7. `overrides` in `CustomLanguage` is strictly a map bounded to `<= 60` keys.
8. All `createdAt` / `updatedAt` timestamps must equal `request.time` (server timestamp).

## 2. Dirty Dozen Attack Payloads (Must All Be Denied)
1. Unauthenticated read of `/users/alice`.
2. Verified user `bob` reading `/users/alice/entries/day_1`.
3. `alice` creating `/users/alice` with `ownerId: "bob"` (Identity Spoofing).
4. `alice` updating `/users/alice` with an extra shadow field `isAdmin: true` (Shadow Update).
5. `alice` creating `/users/alice` with `email_verified: false` (Unverified Write).
6. `alice` creating `/users/alice/entries/day_1` with `day: 400` (Out-of-range Day).
7. `alice` creating `/users/alice/entries/day_1` with `amount: -50` (Negative Deposit).
8. `alice` creating `/users/alice/entries/day_1` with a 500-char `note` (Size Overflow).
9. `alice` writing `/users/alice/entries/invalid$id` (Path ID Poisoning).
10. `alice` creating `/users/alice/languages/en` (Locked Default Language Tampering).
11. `alice` updating `/users/alice` changing `createdAt` (Immutable Timestamp Tampering).
12. `alice` listing `/users` collection (Blanket Enumeration).
