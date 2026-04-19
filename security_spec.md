# Security Spec for VenueFlow

## Data Invariants
1. `waitTimes`: IDs must be alphanumeric. `waitTime` must be non-negative.
2. `stats`: `attendees` must be a positive integer.
3. `users`: Document ID must strictly match the authenticated user's UID.

## The Dirty Dozen (Attack Payloads)
1. **WaitTime Hijack**: Attempt to update `Gate A` wait time as an anonymous user. (Denied)
2. **Stat Poisoning**: Attempt to set `attendees` to -500. (Denied)
3. **Identity Spoofing**: User A attempts to read User B's profile. (Denied)
4. **Shadow Profile**: User A attempts to create a profile for User B. (Denied)
5. **Admin Escalation**: User A attempts to write to a hypothetical `admins` collection. (Denied)
6. **Path Poisoning**: Create a `waitTime` with a 2KB junk character string as ID. (Denied)
7. **Type Mismatch**: Update `waitTime` with a string instead of an integer. (Denied)
8. **Field Injection**: Add a `isVerified: true` field to a user profile. (Denied)
9. **Terminal State Break**: (N/A for this app yet, but we'll lock roles).
10. **Timestamp Fraud**: Craft a `createdAt` in the future for a user. (Denied)
11. **PII Blanket Read**: Anonymous user attempts to list all documents in `/users`. (Denied)
12. **Orphaned Stats**: Attempt to create a `Stats` doc without the required fields. (Denied)

## Rule Goals
- Default Deny.
- Identity isolation for users.
- Role-based access for stats/waittimes.
- Strict schema validation.
