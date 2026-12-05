// Adds `is-in` to a section the first time it scrolls into view. CSS uses it to fill the level meters.
export function revealOnView(section) {
  if (section.classList.contains('is-in')) return;
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    section.classList.add('is-in');
    observer.disconnect();
  }, { threshold: 0.15 }).observe(section);
}
