/**
 * Add / remove an activity from My Trip. On add, the activity's thumbnail flies into the header
 * count (GSAP Flip); the count bumps. Under reduced motion the count simply updates.
 */
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { addToTrip, removeFromTrip, inTrip, syncTripUI } from './trip';

gsap.registerPlugin(Flip);

function bump() {
  const link = document.querySelector<HTMLElement>('[data-trip-link]');
  if (!link) return;
  link.classList.add('is-bumped');
  window.setTimeout(() => link.classList.remove('is-bumped'), 900);
}

function fly(from: HTMLElement) {
  const target = document.querySelector<HTMLElement>('[data-trip-count]');
  if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ghost = from.cloneNode(true) as HTMLElement;
  const r = from.getBoundingClientRect();
  Object.assign(ghost.style, {
    position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
    objectFit: 'cover', borderRadius: '2px', zIndex: '60', pointerEvents: 'none', margin: '0',
  });
  document.body.appendChild(ghost);
  const t = target.getBoundingClientRect();
  gsap.to(ghost, {
    left: t.left + t.width / 2 - 10, top: t.top + t.height / 2 - 10, width: 20, height: 20, opacity: 0.2,
    duration: 0.42, ease: 'power3.inOut', onComplete: () => ghost.remove(),
  });
}

document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-add-activity]');
  if (!btn) return;
  const id = btn.dataset.addActivity!;
  const slug = btn.dataset.activitySlug ?? '';
  const name = btn.dataset.activityName ?? '';
  if (inTrip(id)) {
    removeFromTrip(id);
  } else {
    const added = addToTrip({ id, slug, name });
    if (added) {
      const card = btn.closest<HTMLElement>('[data-activity-card]');
      const thumb = card?.querySelector<HTMLElement>('[data-activity-thumb]') ?? btn;
      fly(thumb);
      bump();
    }
  }
  syncTripUI();
});
