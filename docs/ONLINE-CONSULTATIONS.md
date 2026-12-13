# Online consultations (Google Meet + Paystack)

Patients choose **"Online on Google Meet"** on the Book an Appointment page. They pick a date, start time, session length and consultation type. Then they pay through Paystack with Mobile Money or card. Only after payment are the booking details emailed to the hospital, where staff confirm the time and send the Google Meet link.

| Session length | Fee |
|---|---|
| 30 or 45 minutes | GH₵300 |
| 1 hr, 1 hr 15 min or 1 hr 30 min | GH₵400 |

Fees, durations, time slots and allowed days are all set in `assets/js/booking-config.js`.

---

## Part 1 — One-time Paystack setup (owner)

1. Create an account at **paystack.com** (choose Ghana). Use the hospital's details.
2. Complete **business verification / activation** in the dashboard (registration documents, owner ID, settlement account or Mobile Money wallet). Live payments only work after Paystack approves the account.
3. Go to **Settings → API Keys & Webhooks**. Copy the **Test Public Key** (`pk_test_…`).
4. Open `assets/js/booking-config.js` and paste it:
   ```js
   paystackPublicKey: "pk_test_xxxxxxxxxxxxxxxxxxxx",
   ```
5. Upload the file to GitHub. On the live site, make a test booking and pay with one of the **test card / test Mobile Money details listed in Paystack's documentation**. No real money moves in test mode.
6. When everything works, replace it with the **Live Public Key** (`pk_live_…`) and upload again.

⚠️ **Never** put the **Secret key** (`sk_…`) in any website file. Anyone can read website files.

Also make sure the Formspree endpoint is set in `assets/js/config.js`. That is how booking details reach kayibuehospital@gmail.com. If it isn't set, the patient still pays, and the site asks them to send their details and payment reference by WhatsApp.

---

## Part 2 — What staff do for every online booking

You'll receive an email titled **"PAID online consultation — [name] — [date] [time]"**. Paystack also sends its own payment notification.

1. **Check the payment in Paystack first.** Dashboard → **Transactions** → search the **reference** (starts with `KYB-`).
   - Status must be **Success**.
   - Amount must match the length booked: **GH₵300** for 30/45 min, **GH₵400** for 1 hr–1 hr 30.
   - The booking details also appear on the transaction (patient name, date, time, length).
   > The website calculates the fee in the patient's browser. Paystack is the only proof of payment. Never send a link without seeing **Success** and the **correct amount** in Paystack.
2. **Check the time is free** in the hospital's Google Calendar.
3. **Create the meeting:** Google Calendar (kayibuehospital@gmail.com) → new event at the confirmed date/time and length → **Add Google Meet video conferencing** → add the patient's email as a guest → Save → **Send** invitation.
4. **Send the link by WhatsApp too**, using the template below.
5. **If the requested time isn't possible,** call the patient and agree a new time. If no time suits, refund in Paystack (Transactions → the payment → **Refund**).
6. On the day, the clinician joins a few minutes early from the hospital account.

### Message template (email / WhatsApp)

> Hello [Name], thank you for booking an online consultation with Kayibue Herbal and Alternative Hospital.
>
> 📅 [Day, date] at [time] ([length])
> 🔗 Google Meet: [link]
> 🧾 Payment reference: [KYB-…]
>
> Please join from a quiet, private place with good internet. On a phone, install the Google Meet app first. If you need to reschedule, contact us at least 24 hours before on 024 480 9511.
>
> Online consultations are not for emergencies. In an emergency, call 112.
>
> — Kayibue Herbal and Alternative Hospital · Healing the Nations

---

## Part 3 — Changing settings (`assets/js/booking-config.js`)

| To change | Edit |
|---|---|
| Fees | `feeTiers`. Each tier is "up to X minutes costs Y cedis". |
| Session lengths offered | `durations` (minutes) |
| Start times | `timeSlots` (24-hour, e.g. "14:30") |
| Days allowed | `allowedDays` (0 = Sunday … 6 = Saturday) |
| Payment methods | `channels` (e.g. `["mobile_money", "card"]`) |

Also update the fee table on `appointment.html` ("Online consultation fees" card) if you change fees.

## Optional future upgrade

For fully automatic confirmation (the site checks the payment itself and emails the Meet link without staff action), a small serverless function (e.g. Cloudflare Workers or Netlify Functions, free tiers) can verify each payment with Paystack's secret key and create the calendar event. That isn't possible on GitHub Pages alone, which only serves static files. The manual check above is secure and enough to start.

## Owner to confirm

- [ ] Rescheduling and refund policy wording (the "Before you pay" box on the booking page)
- [ ] Which consultation types are offered online
- [ ] Days and time slots for online sessions
- [ ] Who checks bookings and how quickly the Meet link is sent
