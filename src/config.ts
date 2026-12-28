/** Launch details that are still to be decided. Screens adapt when these are filled in. */
export const config = {
  /**
   * Turn on once a store billing provider is connected. Until then everything is free:
   * no trial starts, and plans and prices stay out of sight.
   */
  payments: false as boolean,
  /** App Store / Play Store page, used by Share and Rate. "Rate us" is hidden without it. */
  storeUrl: null as string | null,
  /** Where feedback emails go. Feedback is hidden without it. */
  supportEmail: 'bewake.verma@gmail.com' as string | null,
  /** Shown on the paywall, for example '₹99 a month'. */
  prices: { yearly: null as string | null, monthly: null as string | null, lifetime: null as string | null },
};
