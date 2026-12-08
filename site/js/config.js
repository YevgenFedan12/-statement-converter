// Business configuration. Filled in once the owner connects payments (see ops/OWNER_ACTIONS.md).
export const CONFIG = {
  brand: 'StatementLocal',
  // Stripe Payment Links (Managed Payments). After payment each redirects to <site>/?session_id={CHECKOUT_SESSION_ID}.
  checkout: {
    monthly: 'https://buy.stripe.com/7sY5kDgjEcdl9u62f08bS00',   // $19 / month
    yearly: 'https://buy.stripe.com/eVq28r2sO7X56hU3j48bS01',    // $149 / year
    lifetime: 'https://buy.stripe.com/5kQ3cv1oK4KTeOqdXI8bS02',  // $99 one-time launch deal (first 200 buyers)
  },
  // Cloudflare Worker that verifies purchases with Stripe (worker/license.js).
  licenseVerifyUrl: 'https://statementlocal-license.yevgenfedan.workers.dev/',
  // Free tier
  freeExportsPerDay: 2,
  freeMaxPages: 5,
  supportEmail: '',
};
