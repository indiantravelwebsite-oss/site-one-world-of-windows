/**
 * The company. Every template reads its name and contact details from here, so they change in one
 * place without touching layouts or copy.
 */
export const BRAND = {
  name: 'Vectis Travel',
  /** Short mark for tight spaces. */
  mark: 'VT',
  legalName: 'Vectis Travel Private Limited',
  tagline: 'Windows onto real places, and a person to plan the rest.',
  /** The site's address on the web. */
  url: 'https://www.vectistravel.in',
  /**
   * How to reach a person. The footer, How it works, the enquiry's send step and the search-engine
   * record show only the values that are set; WhatsApp and hours are not confirmed.
   */
  contact: {
    phones: [
      { label: '+91 70211 62567', tel: '+917021162567' },
      { label: '+91 90822 86248', tel: '+919082286248' },
    ],
    whatsapp: null as string | null,
    email: 'admin@vectistravel.in' as string | null,
    hours: null as string | null,
    address: {
      lines: ['Office 42/B, 4th Floor, B Wing', 'Mittal Court, Nariman Point', 'Mumbai 400021'],
      street: 'Office 42/B, 4th Floor, B Wing, Mittal Court, Nariman Point',
      locality: 'Mumbai',
      region: 'Maharashtra',
      postalCode: '400021',
      country: 'IN',
    },
  },
} as const;
