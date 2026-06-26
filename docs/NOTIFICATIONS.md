# Elan Pilates — Notifications

Two parts: **device registration** (so the backend can send push notifications)
and the **in-app notification feed**.

Source signal: `POST /user/UpdateNotificationId` (registers a device push id on
launch and returns the member's memberships). Elan maps this to
`POST /api/notifications`.

---

## Device registration

On app launch (splash), the client registers the device's push token:

```
POST /api/notifications
{ "deviceId": "<synthetic push id>", "ownerKeys": [3504] }
→ { "ok": true }
```

- `deviceId` — the push notification token from the OS/push provider (synthetic
  in the mock; **no real device id is stored**).
- `ownerKeys[]` — membership/owner keys the device should receive alerts for
  (mirrors the source request body).
- In the proposed schema this upserts a row in `devices`
  (`device_id`, `platform`, `owner_keys`, `last_seen`).

The source returned the member's memberships from this same call; Elan keeps that
data in `GET /api/memberships` instead and returns only `{ ok }` from registration.

---

## In-app feed

`GET /api/notifications` returns the feed:

```jsonc
[
  { "id": "n1", "title": "Your class is confirmed",
    "body": "Signature Reformer with Lina is booked. See you on the mat.",
    "date": "2026-06-26T09:10:00", "read": false, "kind": "booking" }
]
```

Mark read when the member opens the feed:
```
POST /api/notifications { "action": "markRead" } → { "ok": true }
```

---

## Notification types (`kind`)

| `kind` | Used for | Example |
|---|---|---|
| `booking` | Booking confirmations, waitlist promotion, cancellations | "Your class is confirmed" |
| `membership` | Package activation, low credits, validity ending | "7 sessions remaining" |
| `promo` | Seasonal offers, new packages | "Summer Edition is here" |
| `reminder` | Upcoming-class reminders | "Tower Pilates starts in 2 hours" |

---

## When notifications are created

| Event | `kind` |
|---|---|
| Package checkout success | `membership` ("Package activated") |
| Booking confirmed | `booking` |
| Waitlist promotion (target) | `booking` |
| Booking cancelled | `booking` |
| Credits running low / validity ending (target) | `membership` |
| Class reminder ~2h before (target) | `reminder` |
| New seasonal package / offer | `promo` |

The mock creates a `membership` notification on checkout; reminders, low-credit,
and waitlist-promotion notifications are target behaviors for the real backend.

---

## Unread badge

The Home/Profile bell shows the count of `read: false` items. Opening the feed
marks all read and clears the badge.

---

## Privacy note

No real device tokens, member contact details, or push provider credentials from
the source capture are used. Push provider keys live in env vars
(`PUSH_PROVIDER_KEY`, see `AUTHENTICATION.md`), never in code.
