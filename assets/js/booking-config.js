/* ==========================================================================
   ONLINE CONSULTATION (Google Meet) + PAYSTACK SETTINGS
   ========================================================================== */
window.KAYIBUE_BOOKING = {
  /*
   * Paystack PUBLIC key (starts with pk_test_ or pk_live_).
   * Paystack dashboard → Settings → API Keys & Webhooks.
   * Use pk_test_... first to try it with test payments, then switch to pk_live_...
   * NEVER put the SECRET key (sk_...) here — this file is public.
   * While this is empty, online booking shows "being set up" and offers WhatsApp instead.
   */
  paystackPublicKey: "",

  currency: "GHS",

  /* Session lengths offered (minutes). */
  durations: [30, 45, 60, 75, 90],

  /* Fee tiers in Ghana cedis: a session up to `upTo` minutes costs `fee`.
     30–45 min = GH₵300, over 45 min up to 1 hr 30 = GH₵400. */
  feeTiers: [
    { upTo: 45, fee: 300 },
    { upTo: 90, fee: 400 }
  ],

  /* Start times offered (24-hour). The team confirms the final time. */
  timeSlots: ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
              "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"],

  /* Days online sessions can be requested: 0 = Sunday … 6 = Saturday. */
  allowedDays: [1, 2, 3, 4, 5, 6],

  /* Payment channels shown in the Paystack window. */
  channels: ["mobile_money", "card"]
};
