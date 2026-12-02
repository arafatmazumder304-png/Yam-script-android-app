# Security Specification & Red-Team Test Plan

## 1. Data Invariants
1. A `/users/{userId}` document may only be read (`get`), created, updated, or deleted by the matching authenticated user (`request.auth.uid == userId`) or a verified admin.
2. Every write to `/users/{userId}` requires a verified email (`request.auth.token.email_verified == true`).
3. Users cannot self-assign `role: "admin"` during creation or elevate their `role` during update unless they are already a verified admin.
4. `uid`, `email`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must match `request.time`.
5. No unauthenticated or cross-user `list` queries are permitted on `/users`.
6. `/admins/{adminId}` is strictly denied for client writes; only admins can read their own admin record.
7. `/store_config/{configId}` (`configId == 'public'`) is publicly readable (contains zero PII, only storefront theme, branding, and hosted logo/favicon URLs) and writable only by verified admins (`isAdmin()`). All image URL fields (`logoUrl`, `faviconUrl`) are bounded to `<= 2048` chars to reject giant base64 payloads.
8. `/store_products/{productId}` is publicly readable (catalog items, zero PII) and writable (`create`, `update`, `delete`) only by verified admins (`isAdmin()`), with strict schema checks, `id == productId`, non-negative bounded prices, and `thumbnailUrl`/`galleryImages` bounded to `<= 2048` chars.
9. `/store_sliders/{sliderId}` is publicly readable (hero banners, zero PII) and writable (`create`, `update`, `delete`) only by verified admins (`isAdmin()`), with strict schema checks, `id == sliderId`, and `imageUrl` bounded to `<= 2048` chars.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` on `/users/user123`.
2. Signed-in user `alice` reading `/users/bob` (PII cross-read).
3. Signed-in user `alice` running `list` on `/users` without admin privileges.
4. Signed-in user with `email_verified: false` creating `/users/alice`.
5. User `alice` creating `/users/alice` with `role: "admin"` (privilege escalation).
6. User `alice` creating `/users/alice` with `uid: "bob"` (identity spoofing).
7. User `alice` creating `/users/alice` with extra shadow field `isVerified: true` (shadow field).
8. User `alice` updating `/users/alice` to change `role` from `"customer"` to `"admin"`.
9. User `alice` updating `/users/alice` to change immutable `createdAt` or `email`.
10. User `alice` injecting a >120 character `name` or >2048 character `avatarUrl` (resource exhaustion / base64 injection).
11. User `alice` targeting an invalid document ID `/users/bad$id!` (path variable poisoning).
12. User `alice` writing to `/admins/alice` directly (admin registry tampering).
13. Non-admin customer or unauthenticated user attempting to write `/store_config/public`, `/store_products/prod-1`, or `/store_sliders/slider-1`.
14. Admin attempting to write a >2048-character base64 image string into `thumbnailUrl`, `imageUrl`, or `logoUrl`.
