import { clamp, easeInOutCubic as ease, prefersReducedMotion } from "./motion";
import { createGlow, WORDMARK } from "./webgl/glow";

export const INTRO_SEEN_KEY = "athar-intro-seen";
export const PRE_INTRO_CLASS = "pre-intro";

/**
 * Runs in the document head, before the first paint, so a first-time visitor never sees the page
 * flash before the introduction covers it.
 */
export const preIntroScript = `try{if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&sessionStorage.getItem('${INTRO_SEEN_KEY}')!=='1')document.documentElement.classList.add('${PRE_INTRO_CLASS}')}catch(e){}`;

// seconds
const SEQUENCE = {
  /** The mark is flat amber and the page's own logo takes over. */
  handover: 6.9,
  dissolve: { at: 7.0, length: 0.5 },
  copy: { at: [6.9, 7.02, 7.14, 7.32, 7.44], length: 0.55 },
  header: { at: 6.9, length: 0.8 },
  /** The box opens onto the hero photograph. */
  open: { at: 7.6, length: 1.3 },
  end: 8.9,
};

const SCROLL_KEYS = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Escape"];

type Elements = {
  page: HTMLElement;
  overlay: HTMLElement;
  canvas: HTMLCanvasElement;
  skip: HTMLElement;
  header: HTMLElement;
  logo: SVGSVGElement;
  copy: HTMLElement;
  background: HTMLElement;
  cue: HTMLElement;
};

/** Whether the introduction still has to play during this visit; read once from the page. */
let pending: boolean | undefined;

/**
 * The introduction: light fills the screen, gathers into the logo, and the logo's box opens onto
 * the hero. It animates the page's real elements, so it ends exactly on the finished layout.
 */
export function createIntro(
  { page, overlay, canvas, skip, header, logo, copy, background, cue }: Elements,
  startScene: () => void,
) {
  const root = document.documentElement;
  const staged = [...copy.querySelectorAll<HTMLElement>("[data-staged]")];
  const animated = [logo, copy, background, cue, header, overlay, ...staged];
  const listeners = new AbortController();

  let glow: ReturnType<typeof createGlow> = null;
  let running = false;
  let raf = 0;
  let startedAt = 0;
  let layout: ReturnType<typeof measure>;

  function measure() {
    const viewWidth = root.clientWidth;
    const viewHeight = window.innerHeight;
    const mobile = viewWidth < 700;
    const logoRect = logo.getBoundingClientRect();
    const copyRect = copy.getBoundingClientRect();
    // where the mark is held, centred above the headline, before it moves to its place on the page
    const width = mobile ? viewWidth * 0.82 : Math.min(viewWidth * 0.56, 700);
    const height = (width * WORDMARK.viewBox[3]) / WORDMARK.viewBox[2];
    const gap = mobile ? 30 : 40;
    const top = Math.max(96, (viewHeight - (height + gap + copyRect.height)) / 2);
    const left = viewWidth / 2 - width / 2;
    return {
      viewWidth,
      viewHeight,
      logoRect,
      copyRect,
      hold: { left, top, width, height },
      copyHold: { left: viewWidth / 2 - copyRect.width / 2, top: top + height + gap },
    };
  }

  function render(t: number) {
    const { viewWidth, viewHeight, logoRect, copyRect, hold, copyHold } = layout;
    const progress = (at: number, length: number) => ease(clamp((t - at) / length, 0, 1));

    const { dissolve } = SEQUENCE;
    if (t < dissolve.at + dissolve.length) glow?.render(t);
    overlay.style.opacity = String(1 - clamp((t - dissolve.at) / dissolve.length, 0, 1));
    logo.style.opacity = t >= SEQUENCE.handover ? "1" : "0";

    staged.forEach((element, i) => {
      const shown = progress(SEQUENCE.copy.at[i], SEQUENCE.copy.length);
      element.style.opacity = String(shown);
      element.style.transform = `translateY(${(1 - shown) * 10}px)`;
    });
    const headerShown = progress(SEQUENCE.header.at, SEQUENCE.header.length);
    header.style.opacity = String(headerShown);
    header.style.pointerEvents = headerShown > 0.5 ? "" : "none";

    const open = progress(SEQUENCE.open.at, SEQUENCE.open.length);
    const rest = 1 - open;
    const scale = 1 + (hold.width / logoRect.width - 1) * rest;
    logo.style.transform = `translate(${(hold.left - logoRect.left) * rest}px,${(hold.top - logoRect.top) * rest}px) scale(${scale})`;
    copy.style.transform = `translate(${(copyHold.left - copyRect.left) * rest}px,${(copyHold.top - copyRect.top) * rest}px)`;
    const right = viewWidth - hold.left - hold.width;
    const bottom = viewHeight - hold.top - hold.height;
    background.style.clipPath = `inset(${hold.top * rest}px ${right * rest}px ${bottom * rest}px ${hold.left * rest}px)`;
    background.style.opacity = String(clamp(open / 0.18, 0, 1));
    cue.style.opacity = String(clamp((open - 0.8) / 0.2, 0, 1));
    if (t >= SEQUENCE.open.at) startScene();
  }

  function tick(now: number) {
    if (!running) return;
    const t = (now - startedAt) / 1000;
    if (t >= SEQUENCE.end) {
      finish();
      return;
    }
    render(t);
    raf = requestAnimationFrame(tick);
  }

  function reset() {
    running = false;
    cancelAnimationFrame(raf);
    listeners.abort();
    glow?.destroy();
    glow = null;
    overlay.classList.remove("on");
    skip.classList.remove("on");
    root.classList.remove(PRE_INTRO_CLASS);
    for (const { style } of animated) {
      style.opacity = "";
      style.transform = "";
      style.clipPath = "";
      style.pointerEvents = "";
    }
  }

  function finish() {
    reset();
    pending = false;
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // storage can be blocked; the introduction then plays again on the next load
    }
    startScene();
  }

  function play() {
    window.scrollTo({ top: 0, behavior: "instant" });
    page.style.animation = "none"; // the page's own entrance would shift what is measured here
    overlay.classList.add("on");
    skip.classList.add("on");
    glow = createGlow(canvas, WORDMARK);
    if (!glow) {
      finish();
      return;
    }
    layout = measure();
    glow.place(layout.hold);
    running = true;
    render(0);
    root.classList.remove(PRE_INTRO_CLASS);
    startedAt = performance.now();
    raf = requestAnimationFrame(tick);

    // any attempt to move through the page ends the introduction
    const options = { signal: listeners.signal, passive: true };
    skip.addEventListener("click", finish, options);
    header.addEventListener("click", finish, { ...options, capture: true });
    window.addEventListener("wheel", finish, options);
    window.addEventListener("touchmove", finish, options);
    window.addEventListener("resize", finish, options);
    window.addEventListener(
      "keydown",
      (event) => SCROLL_KEYS.includes(event.key) && finish(),
      options,
    );
  }

  pending ??= root.classList.contains(PRE_INTRO_CLASS);
  if (pending && !prefersReducedMotion()) play();
  else finish();

  return { destroy: reset };
}
