/**
 * Geometry of the homepage destination wall, in reference pixels.
 *
 * Desktop rectangles are drawn on a 1440 x 836 stage (1440 x 900 viewport minus the header).
 * At runtime the top-left corner scales with the stage's width and height independently, and the
 * size scales by the smaller of the two ratios. Gaps therefore never shrink below their reference
 * size, so no two windows overlap and none enters the copy area at any viewport size.
 *
 * Portrait tablets use a 768 x 960 stage (slots 0 to 13) and phones a 390 x 780 stage (slots 0 to 9).
 *
 * Carousel slots are assigned from the desktop wall: the upper half of the windows (by vertical
 * centre) fill the carousel's top row and the lower half its bottom row, each row in left-to-right
 * order. Windows keep their horizontal order within a row and never change rows, which keeps their
 * paths apart. Slots run column by column (slot = column * 2 + row), so keyboard order stays local.
 */
export type Rect = { id: string; x: number; y: number; w: number; h: number };

export const DESKTOP_REF = { w: 1440, h: 836 };
export const TABLET_REF = { w: 768, h: 960 };
export const MOBILE_REF = { w: 390, h: 780 };

/** Space the hero copy needs, centred on the stage, including its margin. */
export const DESKTOP_COPY = { x: 456, y: 244, w: 528, h: 348 };
export const TABLET_COPY = { x: 144, y: 318, w: 480, h: 324 };
export const MOBILE_COPY = { x: 0, y: 252, w: 390, h: 276 };

/*
 * Desktop: two anchors (upper left, lower right), small windows gathered into tight clusters
 * about 12 px apart, everything else at irregular wider spacing. Edges are offset on purpose so
 * few windows share a line. The clearing around the copy is wider at its upper right and lower
 * left, where the anchors pull away.
 */
export const WALL_DESKTOP: Rect[] = [
  { id: 'W1', x: -48, y: 28, w: 330, h: 222 },
  { id: 'W2', x: 294, y: 40, w: 150, h: 104 },
  { id: 'W3', x: 302, y: 156, w: 124, h: 150 },
  { id: 'W4', x: 520, y: 30, w: 236, h: 156 },
  { id: 'W5', x: 790, y: 82, w: 138, h: 96 },
  { id: 'W6', x: 988, y: 20, w: 196, h: 140 },
  { id: 'W7', x: 1196, y: 34, w: 270, h: 184 },
  { id: 'W8', x: 1030, y: 196, w: 142, h: 112 },
  { id: 'W9', x: 1238, y: 256, w: 182, h: 244 },
  { id: 'W10', x: 1046, y: 344, w: 166, h: 122 },
  { id: 'W11', x: 1010, y: 520, w: 300, h: 206 },
  { id: 'W12', x: 1322, y: 536, w: 150, h: 112 },
  { id: 'W13', x: 1334, y: 662, w: 130, h: 168 },
  { id: 'W14', x: 1092, y: 744, w: 204, h: 132 },
  { id: 'W15', x: 806, y: 642, w: 160, h: 118 },
  { id: 'W16', x: 560, y: 626, w: 212, h: 150 },
  { id: 'W17', x: 614, y: 788, w: 168, h: 110 },
  { id: 'W18', x: 380, y: 606, w: 140, h: 184 },
  { id: 'W19', x: 58, y: 330, w: 200, h: 140 },
  { id: 'W20', x: -30, y: 500, w: 236, h: 166 },
  { id: 'W21', x: 218, y: 494, w: 128, h: 96 },
  { id: 'W22', x: 38, y: 700, w: 262, h: 162 },
];

/* Portrait tablets: fourteen windows, seven above the copy and seven below, two cropped at the sides. */
export const WALL_TABLET_TOP: Omit<Rect, 'id'>[] = [
  { x: -40, y: 30, w: 250, h: 170 },
  { x: 226, y: 58, w: 150, h: 112 },
  { x: 420, y: 22, w: 190, h: 136 },
  { x: 626, y: 70, w: 180, h: 128 },
  { x: 250, y: 186, w: 140, h: 108 },
  { x: 460, y: 176, w: 144, h: 110 },
  { x: -52, y: 292, w: 172, h: 124 },
];
export const WALL_TABLET_BOTTOM: Omit<Rect, 'id'>[] = [
  { x: 652, y: 520, w: 160, h: 120 },
  { x: -30, y: 676, w: 222, h: 152 },
  { x: 206, y: 700, w: 140, h: 104 },
  { x: 380, y: 662, w: 220, h: 160 },
  { x: 630, y: 676, w: 170, h: 124 },
  { x: 120, y: 850, w: 200, h: 140 },
  { x: 440, y: 852, w: 170, h: 130 },
];

/* Phones: ten windows, five above the copy and five below, in loose pairs. */
export const WALL_MOBILE_TOP: Omit<Rect, 'id'>[] = [
  { x: -24, y: 20, w: 168, h: 118 },
  { x: 156, y: 36, w: 104, h: 136 },
  { x: 40, y: 158, w: 98, h: 82 },
  { x: 284, y: 16, w: 130, h: 100 },
  { x: 276, y: 128, w: 120, h: 104 },
];
export const WALL_MOBILE_BOTTOM: Omit<Rect, 'id'>[] = [
  { x: -20, y: 548, w: 150, h: 104 },
  { x: 142, y: 560, w: 120, h: 150 },
  { x: 24, y: 668, w: 100, h: 84 },
  { x: 280, y: 540, w: 130, h: 96 },
  { x: 210, y: 724, w: 170, h: 110 },
];

/** Desktop wall ids in carousel slot order (slot 0 is the first carousel window). */
export function slotOrder(rects: Rect[] = WALL_DESKTOP): string[] {
  const cy = (r: Rect) => r.y + r.h / 2;
  const cx = (r: Rect) => r.x + r.w / 2;
  const byY = [...rects].sort((a, b) => cy(a) - cy(b));
  const half = Math.ceil(byY.length / 2);
  const top = byY.slice(0, half).sort((a, b) => cx(a) - cx(b));
  const bottom = byY.slice(half).sort((a, b) => cx(a) - cx(b));
  const out: string[] = [];
  for (let c = 0; c < half; c++) {
    if (top[c]) out.push(top[c].id);
    if (bottom[c]) out.push(bottom[c].id);
  }
  return out;
}

const byCentreX = (list: Omit<Rect, 'id'>[]) => [...list].sort((a, b) => a.x + a.w / 2 - (b.x + b.w / 2));

/**
 * Small-screen rectangle for a carousel slot, or null when the slot is not on that wall.
 * Slot 2c is the c-th upper window from the left, slot 2c + 1 the c-th lower one, so on these
 * walls too a window keeps its row and its left-to-right order.
 */
export function smallRectForSlot(slot: number, size: 'tablet' | 'mobile'): Omit<Rect, 'id'> | null {
  const col = Math.floor(slot / 2);
  const [top, bottom] = size === 'tablet' ? [WALL_TABLET_TOP, WALL_TABLET_BOTTOM] : [WALL_MOBILE_TOP, WALL_MOBILE_BOTTOM];
  return byCentreX(slot % 2 === 0 ? top : bottom)[col] ?? null;
}
