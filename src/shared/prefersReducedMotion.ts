export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function showReducedMotionBanner(): void {
  if (!prefersReducedMotion()) return;

  const banner = document.getElementById('motion-banner');
  if (banner) banner.hidden = false;
}
