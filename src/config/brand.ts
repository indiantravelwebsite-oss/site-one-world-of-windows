/**
 * Temporary brand label. The company name is pending; every template reads it from here
 * so the name can be replaced in one place without touching layouts or copy.
 */
export const BRAND = {
  name: 'Site One',
  /** Short mark for tight spaces (favicon text, mobile header). */
  mark: 'S1',
  /** Shown in the footer until the registered entity is confirmed. */
  legalName: 'Site One (company name pending)',
  tagline: 'Windows onto real places, and a person to plan the rest.',
  /**
   * How to reach a person. Pending from the company: each value stays null until it is confirmed,
   * and the footer and enquiry confirmation show only the values that are set.
   */
  contact: {
    phone: null as string | null,
    whatsapp: null as string | null,
    email: null as string | null,
    hours: null as string | null,
    address: null as string | null,
  },
} as const;
