// T3 reveals a newly selected tab, but moving to an overlay or resizing a
// strip that already overflows can leave the larger active tab outside it.
// The existing resize observer reattaches on render. Ignore repeated widths
// so the scroll buttons, wheel and trackpad can still reach inactive tabs.
const measured = new WeakMap<HTMLElement, number>();

export function fitIllustratedTab(viewport: HTMLElement) {
  const width = viewport.clientWidth;
  if (measured.get(viewport) === width) return;
  measured.set(viewport, width);
  if (!width || viewport.scrollWidth <= width) return;
  if (!getComputedStyle(viewport).getPropertyValue("--gate-tab-size")) return;
  viewport.querySelector<HTMLElement>("[data-active-tab=true]")?.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: "instant",
  });
}
