# Elan Pilates — Payments

Currency is **Saudi Riyal (SAR)** throughout. Members pay for **session
packages**; individual class bookings are paid by **consuming a session credit**
(not a per-class charge). A prepaid **wallet** can offset package purchases.

---

## 1. What costs money

| Item | Charged how |
|---|---|
| Session package (1/6/12/16/24 Sessions) | One-time purchase at checkout, priced by validity option (SAR) |
| Class booking | Free at booking time — consumes 1 credit from an active package |
| Waitlist join | Free; only converts to a credit-consuming booking if promoted |

So the revenue event is the **package checkout**, not the class booking.

---

## 2. Pricing model

Each package has one or more **price options**, each defining a **validity window**
and an **amount** in SAR. Mock catalogue:

| Package | Sessions | Validity option | Amount (SAR) |
|---|---|---|---|
| 24 Sessions | 24 | 6 Months Validity | 5,990 |
| 12 Sessions | 12 | 3 Months Validity | 3,258 |
| Summer Edition · 16 Sessions | 16 | 3 Months Validity | 3,500 |
| 6 Sessions | 6 | 1 Month Validity | 1,783 |
| 1 Session | 1 | 7 Days Validity | 360 |

Per-session price decreases with larger bundles (incentive to commit).

---

## 3. Wallet

```json
{ "balance": 360, "currencyCode": "SAR" }
```

- Prepaid SAR balance held per member (`GET /api/wallet`).
- At checkout, with **Use wallet** enabled, the applied amount is:

```
walletUsed     = min(walletBalance, optionAmount)
newWalletBalance = walletBalance - walletUsed
amountCharged  = optionAmount - walletUsed   // to external method
```

- Example: wallet 360 SAR against a 360 SAR "1 Session" option → fully covered,
  `amountCharged = 0`, wallet → 0.
- The mock decrements the wallet immediately on checkout and returns `walletUsed`.

---

## 4. Checkout request → result

```
POST /api/checkout
{
  "serviceKey": 84276, "optionKey": 123010,
  "service": "24 Sessions", "option": "6 Months Validity",
  "sessions": 24, "amount": 5990, "validityDays": 180,
  "useWallet": true
}
→
{ "ok": true, "message": "Package activated.", "walletUsed": 360,
  "membership": { ...UserMembership, "points": 24, "totalPoints": 24,
                  "dateFrom": "now", "dateTo": "now + 180d" } }
```

On success: a membership with credits + validity is created, the wallet is
reduced, and a "Package activated" notification is added.

---

## 5. Invoices / pending payments

The source booking model carried `PaidAmount`, `OutstandingAmount`, `Voucher`,
and `CurrencyCode`, implying invoice/partial-payment support:

- **Paid amount** — settled so far.
- **Outstanding amount** — remaining balance (a *pending payment*).
- **Voucher** — discount/credit code applied.

In the proposed Postgres schema (`DATABASE_SCHEMA.md`), these map to the
`payments` table (`amount`, `wallet_applied`, `amount_charged`, `status` of
`pending|paid|failed|refunded`, `invoice_number`) plus a `wallet_transactions`
ledger. The current mock keeps `paidAmount`/`outstandingAmount` on bookings (both
`0` for credit bookings) but does not yet model multi-step invoices.

---

## 6. Refunds

- Cancelling a future credit booking refunds **1 session credit** to the
  membership (not money). See `BOOKINGS.md` / `BUSINESS_RULES.md` §8.
- Monetary refunds (package returns) would post a `+refund` `wallet_transaction`
  and set the related `payments.status = 'refunded'` (target design).

---

## 7. Payment methods (target)

`payments.method`: `wallet | card | apple_pay | transfer`. The mock supports
**wallet** only; card/Apple Pay/transfer are integration points for the real
backend.
