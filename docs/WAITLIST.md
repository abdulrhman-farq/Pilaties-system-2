# Elan Pilates — Waitlist

When a class is full, members join a **waitlist** instead of booking. If a seat
frees, the next waitlisted member is **promoted** to a confirmed booking.

Source signals: `GET /WaitingList/UserList` and `GET /booking/customer?type=4`
(waitlist bucket), plus a `IsWaitingList` flag on price options.

---

## When the waitlist engages

- A class instance is **Full** when `booked >= capacity` (`status = "Full"`).
- A booking attempt on a full class returns code **`waitlisted`** and creates a
  booking with `bucket = 4`, `isApproved = false`, `points = 0` (no credit taken).
- The waitlist branch runs **before** the credit check, so a member without
  credits can still join a waitlist (credit is only consumed on promotion).

## Waitlist entry

In the proposed schema (`DATABASE_SCHEMA.md` → `waitlist`):

| Field | Meaning |
|---|---|
| `position` | FIFO order (1 = next to be promoted) |
| `status` | `waiting | promoted | expired | cancelled` |
| `promoted_booking_id` | set when promotion creates a confirmed booking |

The current mock represents waitlist entries simply as bookings with `bucket = 4`
(no explicit position/promotion engine yet — target feature).

---

## Promotion (seat frees)

A seat frees when a confirmed member **cancels** an upcoming booking (or capacity
is increased). Promotion logic (target):

```
on seat_free(class_instance):
  next = waitlist.where(instance, status='waiting').order_by(position).first()
  if next and member_has_active_credit(next.user):
      consume 1 credit
      create booking (bucket=1, isApproved=true)
      mark waitlist entry status='promoted', link promoted_booking_id
      notify member ("A spot opened — you're in")
  else:
      skip to the next eligible waiting member
```

Key rules:
- Promotion is **FIFO** by `position`.
- Promotion consumes the credit at the moment of promotion (not at join time).
- If the next member has no active credit, the system moves to the following
  eligible member (or holds the seat for self-claim, depending on policy).

## Cancelling a waitlist entry

- A member may leave a waitlist before promotion; the entry is removed
  (`status = cancelled`). No credit was held, so nothing is refunded.

## Notifications

- Joining: confirmation that they're on the list.
- Promotion: a `booking`-kind notification ("A spot opened in <class>").
- Expiry: if the class starts before promotion, the waitlist entry expires.

---

## Status in the UI

Waitlist entries appear under **Records → Waitlist** (`GET /api/bookings?type=4`),
visually distinct from confirmed bookings (no Cancel-with-refund, since no credit
is held).
