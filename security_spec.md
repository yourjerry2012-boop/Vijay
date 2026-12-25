# InstaBoost Pro Security Specification

## 1. Data Invariants
1. **PII Isolation**: Email addresses live exclusively in `/users/{userId}` and are readable only by `request.auth.uid == userId`. Public creator discovery uses `/publicProfiles/{profileId}` which contains zero PII.
2. **Ownership Integrity**: Every user-scoped resource (`taskLogs`, `growthEntries`, `blocks`, `reels`, `profileLikes`, `reelLikes`, `reports`) binds its owner/actor UID directly to `request.auth.uid` on create and keeps it immutable on update.
3. **Voluntary Atomic Likes**: Updating `likesCount` on `/publicProfiles/{profileId}` or `/reels/{reelId}` is allowed only in increments/decrements of exactly `1` when paired atomically with creating or deleting the caller's own `/profileLikes/{profileId}_{uid}` or `/reelLikes/{reelId}_{uid}` document (`exists`/`existsAfter`).
4. **Strict Timestamps & Bounds**: All `createdAt`/`updatedAt` fields must equal `request.time`, all IDs match `^[a-zA-Z0-9_\-]+$`, and every string field enforces explicit `size()` limits matching `firebase-blueprint.json`.
5. **No Blanket Reads**: Every `allow list` block filters directly against `resource.data` (`isPublic == true` for public discovery collections, `ownerId == request.auth.uid` / `likerUid == request.auth.uid` / `reporterUid == request.auth.uid` for personal collections).

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-user PII Read**: `GET /users/victimUid` by `attackerUid` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: `CREATE /publicProfiles/uid` with extra `{ isVerified: true }` -> `PERMISSION_DENIED` (`hasOnly`).
3. **Identity Spoofing on Reel**: `CREATE /reels/r1` with `ownerId: "victimUid"` -> `PERMISSION_DENIED`.
4. **Arbitrary Like Inflation**: `UPDATE /reels/r1` setting `likesCount: 9999` without a matching `reelLikes` doc write -> `PERMISSION_DENIED`.
5. **Duplicate Like Forgery**: `CREATE /reelLikes/r1_victimUid` by `attackerUid` -> `PERMISSION_DENIED`.
6. **Fake Client Timestamp**: `CREATE /growthEntries/g1` with `createdAt: 2020-01-01` -> `PERMISSION_DENIED`.
7. **Unbounded String Poisoning**: `CREATE /reels/r1` with 5000-character `caption` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: `CREATE /reels/invalid$id!spaces` -> `PERMISSION_DENIED`.
9. **Report Status Tampering**: `CREATE /reports/rep1` with `status: "reviewed"` or `UPDATE` by non-admin -> `PERMISSION_DENIED`.
10. **Cross-user Block List Scraping**: `LIST /blocks` without `ownerId == auth.uid` -> `PERMISSION_DENIED`.
11. **Non-Instagram Reel URL**: `CREATE /reels/r1` with `reelUrl: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
12. **Points Jump Abuse**: `UPDATE /users/uid` jumping `points` from `0` to `100000` in one write -> `PERMISSION_DENIED`.
