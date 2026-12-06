/**
 * Which destination sits in which wall position, resolved into carousel slot order.
 * Positions are defined in src/data/wall-layout.ts; photographs in src/lib/images.ts.
 */
import { WALL_DESKTOP, slotOrder, smallRectForSlot, type Rect } from '../data/wall-layout';
import { photoFor, type Photo } from './images';
import type { Destination } from './catalogue';

/** Wall position id -> destination slug. Carousel slots 0-9 (the mobile wall) hold the strongest set. */
export const WALL_ASSIGNMENT: Record<string, string> = {
  W1: 'turkey', // slot 0, upper-left anchor
  W20: 'italy',
  W19: 'japan',
  W22: 'morocco',
  W3: 'greece',
  W21: 'norway',
  W2: 'egypt',
  W18: 'vietnam',
  W4: 'switzerland',
  W16: 'india', // slot 9: last on the phone wall
  W5: 'dubai',
  W17: 'jordan',
  W6: 'bali',
  W15: 'thailand', // slot 13: last on the tablet wall
  W8: 'south-africa',
  W11: 'new-zealand', // lower-right anchor
  W10: 'canada',
  W14: 'portugal',
  W9: 'china',
  W12: 'croatia',
  W7: 'spain',
  W13: 'singapore',
};

export type WallItem = {
  slot: number;
  id: string;
  desktop: Rect;
  tablet: Omit<Rect, 'id'> | null;
  mobile: Omit<Rect, 'id'> | null;
  destination: Destination;
  photo: Photo | null;
};

/** The wall's windows in carousel order, joined to catalogue rows. Positions whose destination is missing are skipped. */
export function wallItems(destinations: Destination[]): WallItem[] {
  const bySlug = new Map(destinations.map((d) => [d.slug, d]));
  const byId = new Map(WALL_DESKTOP.map((r) => [r.id, r]));
  const items: WallItem[] = [];
  for (const id of slotOrder()) {
    const destination = bySlug.get(WALL_ASSIGNMENT[id]);
    if (!destination) continue;
    const slot = items.length;
    items.push({ slot, id, desktop: byId.get(id)!, tablet: smallRectForSlot(slot, 'tablet'), mobile: smallRectForSlot(slot, 'mobile'), destination, photo: photoFor(destination.slug) });
  }
  return items;
}
