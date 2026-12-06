/**
 * Add / remove an activity from My Trip. The header count changes in the same frame as the press;
 * the count pill gives one small pulse and any working trip sheet on the page inserts the row in
 * place (src/scripts/trip-sheet.ts). No thumbnail flies across the screen.
 */
import { addToTrip, removeFromTrip, inTrip, syncTripUI, tripItems } from './trip';
import { announce, reducedMotion } from './announce';

function pulse() {
  if (reducedMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-trip-count]').forEach((el) => {
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  });
}

function onClick(e: Event) {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-add-activity]');
  if (!btn) return;
  const d = btn.dataset;
  const id = d.addActivity!;
  if (inTrip(id)) {
    removeFromTrip(id);
    syncTripUI();
    const n = tripItems().length;
    announce(`Removed ${d.activityName} from My Trip. ${n} ${n === 1 ? 'activity' : 'activities'} selected.`);
    return;
  }
  addToTrip({ id, slug: d.activitySlug ?? '', name: d.activityName ?? '', dest: d.activityDest, country: d.activityCountry, img: d.activityImg, price: d.activityPrice, currency: d.activityCurrency });
  syncTripUI();
  pulse();
  const n = tripItems().length;
  announce(`Added ${d.activityName} to My Trip. ${n} ${n === 1 ? 'activity' : 'activities'} selected.`);
}

if (!(window as Window & { __site1Add?: boolean }).__site1Add) {
  (window as Window & { __site1Add?: boolean }).__site1Add = true;
  document.addEventListener('click', onClick);
}
