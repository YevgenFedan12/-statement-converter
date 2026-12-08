// Business configuration. Filled in once the owner connects payments (see ops/OWNER_ACTIONS.md).
export const CONFIG = {
  brand: 'StatementLocal',
  // Stripe Payment Links (Managed Payments). After payment each redirects to <site>/?session_id={CHECKOUT_SESSION_ID}. Empty = "coming soon" waitlist mode.
  checkout: {
    monthly: '',   // $19 / month
    yearly: '',    // $149 / year
    lifetime: '',  // $99 one-time launch deal (first 200 buyers)
  },
  // Cloudflare Worker that verifies purchases with Stripe (worker/license.js).
  licenseVerifyUrl: '',
  // Free tier
  freeExportsPerDay: 2,
  freeMaxPages: 5,
  supportEmail: '',
};
