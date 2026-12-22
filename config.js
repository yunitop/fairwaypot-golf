/* FairwayPot runtime config — placeholders only (no secrets, no personal details).
 * Fill these in before launch; nothing here charges anyone by itself. */
window.FAIRWAYPOT_CONFIG = {
  /* Lifetime Pro checkout link (e.g. Lemon Squeezy, Gumroad or Stripe Payment Link).
   * Leave '' to keep the Pro button in its "coming soon" state — no fake checkout. */
  PRO_CHECKOUT_URL: '',

  /* Google AdSense (optional): set enabled:true + your publisher client + slot ids. */
  ADS: {
    enabled: false,
    client: '',
    slots: { banner: '' },
  },
};
