/**
 * All GSAP usage lives here and is loaded lazily, after the page is idle,
 * so it never competes with first paint. Nothing runs under reduced motion.
 */
export function motionOk(): boolean {
  return typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function whenIdle(fn: () => void, timeout = 1500) {
  const ric = (window as Window & { requestIdleCallback?: typeof requestIdleCallback }).requestIdleCallback
  const run = () => (ric ? ric(fn, { timeout }) : setTimeout(fn, 200))
  if (document.readyState === 'complete') run()
  else window.addEventListener('load', run, { once: true })
}

async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  return { gsap, ScrollTrigger }
}

/** Fade-and-rise for [data-reveal] elements plus the hero parallax. */
export function setupMotion(hero: HTMLElement | null) {
  if (!motionOk()) {
    document.documentElement.classList.remove('motion-ok')
    return
  }
  whenIdle(async () => {
    const { gsap, ScrollTrigger } = await loadGsap()

    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) =>
        gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    })

    if (hero) {
      const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      const layers: [string, number][] = [
        ['#h-sky', 160],
        ['#h-far', 120],
        ['#h-near', 90],
        ['#h-ridge', 55],
        ['#h-village', 30],
      ]
      for (const [sel, y] of layers) gsap.to(hero.querySelector(sel), { y, ease: 'none', scrollTrigger: st })
      gsap.to(hero.querySelector('[data-hero-copy]'), { y: -60, opacity: 0.2, ease: 'none', scrollTrigger: st })
    }

    // Layout can shift once fonts/forecast settle; recompute trigger positions (debounced).
    let t: ReturnType<typeof setTimeout> | undefined
    const refresh = () => {
      clearTimeout(t)
      t = setTimeout(() => ScrollTrigger.refresh(), 250)
    }
    document.fonts?.ready.then(refresh)
    new ResizeObserver(refresh).observe(document.querySelector('main') ?? document.body)
  })
}
