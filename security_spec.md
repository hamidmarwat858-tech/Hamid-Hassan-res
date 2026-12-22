# Security Specification — Dawat-e-Khaas Full Backend

## 1. Data Invariants
- **Admin RBAC**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` AND either email matches the bootstrapped admin or UID exists in `/admins/{uid}`.
- **Public Catalog & Offers (`/menuItems`, `/offers`, `/settings/restaurant`)**:
  - Publicly readable (`get`/`list` for `menuItems`/`offers`; `get` for `settings/restaurant`).
  - Only verified admins may `create`, `update`, or `delete` (settings cannot be deleted).
  - Image URLs strictly validate empty or safe `https://`, `http://`, or `/src/assets/` prefixes to prevent `javascript:` URL injection.
- **Moderated Reviews (`/reviews`)**:
  - Public `get`/`list` allowed ONLY when `resource.data.status == 'approved'` (pending/rejected drafts are never exposed to the public).
  - Guests or signed-in users may `create` reviews ONLY with `status == 'pending'`, `rating` in `1..5`, `authorName` 2–80 chars, `comment` 10–800 chars, valid `ownerUid`, and `createdAt == updatedAt == request.time`.
  - Only verified admins may read unapproved reviews, update moderation `status`, or delete reviews.
- **Master Gate (Orders)**: `/orders/{orderId}/items/{itemId}` can only be created atomically alongside its parent `/orders/{orderId}` document using `getAfter()`/`existsAfter()`, and read only by the authenticated owner or verified admin.
- **PII Isolation (Orders & Reservations)**: Strictly isolated to authenticated owner (`resource.data.ownerUid == request.auth.uid`) or verified admin.
- **Atomic Slot Protection (Reservations)**: Non-admin creates require atomic transaction updating `/reservationSlots/{slotKey}`, enforce non-blocked status and configured capacity limits, and never permit non-admin slot decrements.
- **ID Hardening**: All document path IDs validate `^[a-zA-Z0-9_\-]+$` and length `<= 128`.

## 2. Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Non-admin writes/deletes `/menuItems/{id}`, `/offers/{id}`, or `/settings/restaurant`.
2. Admin-free client creates review with `"status": "approved"`.
3. Unauthenticated user reads/lists pending or rejected reviews.
4. Anonymous GET/LIST `/orders` or `/reservations`.
5. Image URL injection (`"imageUrl": "javascript:alert(1)"`) on menu item or offer.
6. Client-spoofed `createdAt` or `updatedAt` ≠ `request.time`.
7. Extra shadow fields on any entity (`keys().hasOnly(...)`).
8. Order total tampering (`totalPkr != subtotalPkr + deliveryFeePkr`).
9. Orphaned `/orders/{id}/items/{itemId}` without parent order.
10. Overbooking past configured `maxTablesPerSlot` / `maxGuestsPerSlot` or booking blocked slot.
11. Non-admin decrementing `/reservationSlots` or flipping `blocked: true`.
12. Unverified admin email spoof (`email_verified: false`).
