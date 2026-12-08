/**
 * Presentation helpers for catalogue activities: readable text from the catalogue's markdown-like
 * descriptions, honest price labels, resized catalogue images, and themes read from activity names.
 * Shared by server-rendered pages and browser scripts; no DOM, no secrets.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/`/g, '').replace(/\s+/g, ' ').trim();
const isHeading = (line: string) => line.length < 70 && /[A-Z]/.test(line) && !/[a-z]/.test(line.replace(/\([^)]*\)/g, ''));

/** The first descriptive paragraph, as plain text. */
export function lede(description: string | null | undefined, max = 220): string {
  const blocks = (description ?? '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const first = blocks.find((b) => !isHeading(b.split('\n')[0]) && !b.startsWith('- ')) ?? '';
  const text = plain(first);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return (stop > max * 0.6 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…').trim();
}

/** The full description as escaped HTML: paragraphs, small headings and lists. Bold is kept as <strong>. */
export function descriptionHtml(description: string | null | undefined): string {
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { out.push(`<ul>${list.map((l) => `<li>${l}</li>`).join('')}</ul>`); list = []; } };
  const inline = (s: string) => esc(s.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  for (const block of (description ?? '').split(/\n\s*\n/)) {
    for (const raw of block.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      if (/^[-•*]\s+/.test(line)) { list.push(inline(line.replace(/^[-•*]\s+/, ''))); continue; }
      flush();
      if (isHeading(line)) out.push(`<h4>${esc(line.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()))}</h4>`);
      else out.push(`<p>${inline(line)}</p>`);
    }
    flush();
  }
  return out.join('');
}

export type PriceLabel = { listed: boolean; amount: string; text: string };

/** A starting price as the catalogue states it. Zero or missing is "No price listed", never "Free". */
export function priceLabel(price: string | number | null | undefined, currency: string | null | undefined): PriceLabel {
  const n = Number(price);
  if (!currency || !Number.isFinite(n) || n <= 0) return { listed: false, amount: '', text: 'No price listed' };
  let amount: string;
  try {
    amount = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-GB', { style: 'currency', currency, currencyDisplay: currency === 'INR' || currency === 'EUR' || currency === 'GBP' || currency === 'USD' ? 'symbol' : 'code', maximumFractionDigits: 0 }).format(n);
  } catch {
    amount = `${currency} ${Math.round(n).toLocaleString('en-GB')}`;
  }
  return { listed: true, amount, text: `From ${amount}` };
}

/** A resized copy of a catalogue image (Cloudinary delivery transformation), or the original URL. */
export function catalogueImage(url: string | null | undefined, w: number, h: number): string {
  if (!url) return '';
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (!m) return url;
  return `${m[1]}c_fill,g_auto,w_${w},h_${h},f_auto,q_auto/${m[2]}`;
}

/** Themes read from the words in an activity's name. An activity can sit in more than one. */
export const THEMES = [
  { key: 'water', name: 'On the water', blurb: 'Cruises, ferries, lakes, beaches and waterfalls.',
    match: /cruise|boat|ferr(y|ies)|lake|\bbay\b|river|canal|snorkel|\bdiv(e|ing)\b|beach|plaj|lagoon|waterfall|\bfalls\b|strait|gondola|kayak|reef|harbour|harbor|waterfront|marina|sea organ|dolphin|waterbom/i },
  { key: 'heights', name: 'Views from above', blurb: 'Cable cars, funiculars, towers and summits.',
    match: /cable car|funicular|cogwheel|observation|tower|viewpoint|summit|\bpeak\b|top of|kulm|skypool|at the top|panoram|hot.air|balloon|lookout|aiguille|corcovado|the view at/i },
  { key: 'sacred', name: 'Temples, mosques and churches', blurb: 'Places of worship, from Kyoto to Strasbourg.',
    match: /temple|mosque|cath[eé]dral|church|basilica(?! cistern)|monaster|shrine|pagoda|\bwat\b|abbey|chapel|stupa|synagogue|buddha|meteora|notre-dame/i },
  { key: 'history', name: 'Palaces, forts and old towns', blurb: 'Royal houses, ancient sites and walkable old centres.',
    match: /palace|palais|castle|ch[aâ]teau|fort\b|fortress|citadel|ruins|ancient|old town|old city|old quarter|medina|altstadt|historic|archaeolog|acropolis|colosseum|pyramid|unesco|cistern|great wall|residenz|residence|stadium|brandenburg|reichstag|opera/i },
  { key: 'museums', name: 'Museums and galleries', blurb: 'Collections, memorials and libraries.',
    match: /museum|mus[eé]e|gallery|galleries|exhibition|memorial|library|documentation|wunderland/i },
  { key: 'nature', name: 'Parks, gardens and wild places', blurb: 'National parks, gardens, caves, deserts and gorges.',
    match: /national park|\bpark\b|parc\b|parklands|garden|jardin|gorge|cave|forest|desert|safari|wildlife|sanctuary|\bzoo\b|glacier|valley|canyon|trek|hike|hiking|volcano|thermal|springs|pools|ocean road|panda|koala|crocodile/i },
  { key: 'family', name: 'Theme parks and family days', blurb: 'Theme parks, water parks and aquariums.',
    match: /theme park|waterpark|water park|legoland|disney|universal|aquarium|amusement|play museum|motiongate|ski dubai|illusion|wonders|aquaventure|adventure park|ast[eé]rix|house of hype/i },
  { key: 'streets', name: 'Markets, food and city walks', blurb: 'Markets, food stops, squares and walking routes.',
    match: /market|bazaar|souk|food|street|walking|\bwalk\b|stroll|night|shopping|square|platz|promenade|drive|avenida|\bbund\b|tram|winery|wine|galeries lafayette|building/i },
] as const;
export type ThemeKey = (typeof THEMES)[number]['key'];

export function themesOf(name: string): ThemeKey[] {
  return THEMES.filter((t) => t.match.test(name)).map((t) => t.key);
}

/** The country beside a destination's name, or '' when it only repeats the name (Türkiye / Turkey). */
export function countryAfter(name: string | null | undefined, country: string | null | undefined): string {
  if (!country || !name) return country ?? '';
  const n = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const a = n(name), b = n(country);
  const same = a === b || (a === 'turkiye' && b === 'turkey') || a.startsWith(b) || b.startsWith(a);
  return same ? '' : country;
}

/** Catalogue copy with sentences that name another business removed (the catalogue is shared). */
const OTHER_BRANDS = /travel dreams|atlasdore/i;
export function ownCopy(text: string | null | undefined): string {
  if (!text) return '';
  return text.split(/(?<=[.!?])\s+/).filter((sentence) => !OTHER_BRANDS.test(sentence)).join(' ').trim();
}

/** A catalogue name split into its name and the qualifier after " — " or " (", for long names. */
export function splitName(name: string): { main: string; rest: string } {
  if (name.length <= 44) return { main: name, rest: '' };
  const dash = name.indexOf(' — ');
  const paren = name.indexOf(' (');
  const at = [dash, paren].filter((i) => i >= 12).sort((a, b) => a - b)[0];
  if (at === undefined) return { main: name, rest: '' };
  return { main: name.slice(0, at).trim(), rest: name.slice(at).replace(/^\s*—\s*/, '').trim() };
}
