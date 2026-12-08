// Business configuration. Filled in once the owner connects payments (see ops/OWNER_ACTIONS.md).
export const CONFIG = {
  brand: 'StatementLocal',
  // Lemon Squeezy (or Gumroad) checkout links. Empty = "coming soon" waitlist mode.
  checkout: {
    monthly: '',   // $19 / month
    yearly: '',    // $149 / year
    lifetime: '',  // $99 one-time launch deal (first 200 buyers)
  },
  // Cloudflare Worker that proxies Lemon Squeezy license validation (worker/license.js).
  licenseVerifyUrl: '',
  // Free tier
  freeExportsPerDay: 2,
  freeMaxPages: 5,
  supportEmail: '',
};
