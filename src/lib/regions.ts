/** Destination slug -> region, for grouping the destinations index. */
export const REGIONS = ['Asia', 'Europe', 'Africa and the Middle East', 'The Americas and the Caribbean', 'Australia and New Zealand'] as const;
export type Region = (typeof REGIONS)[number];

const BY_SLUG: Record<string, Region> = {
  bali: 'Asia', china: 'Asia', india: 'Asia', japan: 'Asia', malaysia: 'Asia', singapore: 'Asia', 'south-korea': 'Asia', thailand: 'Asia', vietnam: 'Asia',
  austria: 'Europe', belgium: 'Europe', bulgaria: 'Europe', croatia: 'Europe', czechia: 'Europe', denmark: 'Europe', france: 'Europe', germany: 'Europe',
  greece: 'Europe', hungary: 'Europe', ireland: 'Europe', italy: 'Europe', london: 'Europe', netherlands: 'Europe', norway: 'Europe', poland: 'Europe',
  portugal: 'Europe', romania: 'Europe', spain: 'Europe', sweden: 'Europe', switzerland: 'Europe', turkey: 'Europe',
  dubai: 'Africa and the Middle East', egypt: 'Africa and the Middle East', jordan: 'Africa and the Middle East', morocco: 'Africa and the Middle East',
  qatar: 'Africa and the Middle East', 'saudi-arabia': 'Africa and the Middle East', 'south-africa': 'Africa and the Middle East', tunisia: 'Africa and the Middle East',
  argentina: 'The Americas and the Caribbean', belize: 'The Americas and the Caribbean', brazil: 'The Americas and the Caribbean', canada: 'The Americas and the Caribbean',
  'cayman-islands': 'The Americas and the Caribbean', cuba: 'The Americas and the Caribbean', 'dominican-republic': 'The Americas and the Caribbean',
  jamaica: 'The Americas and the Caribbean', mexico: 'The Americas and the Caribbean', 'united-states': 'The Americas and the Caribbean',
  australia: 'Australia and New Zealand', 'new-zealand': 'Australia and New Zealand',
};
export const regionOf = (slug: string): Region | null => BY_SLUG[slug] ?? null;
