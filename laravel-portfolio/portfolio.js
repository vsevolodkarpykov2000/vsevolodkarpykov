const scrollDuration = 200;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame;

function scrollToAnchor(target) {
  cancelAnimationFrame(scrollFrame);
  target.focus({ preventScroll: true });

  const start = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const end = Math.max(0, Math.min(start + target.getBoundingClientRect().top, maxScroll));

  if (reducedMotion.matches || start === end) {
    window.scrollTo(0, end);
    return;
  }

  const startedAt = performance.now();

  function animate(now) {
    const progress = Math.max(0, Math.min((now - startedAt) / scrollDuration, 1));
    const eased = progress * progress * (3 - 2 * progress);
    window.scrollTo(0, start + (end - start) * eased);

    if (progress < 1) {
      scrollFrame = requestAnimationFrame(animate);
    }
  }

  scrollFrame = requestAnimationFrame(animate);
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = link.hash;
    if (!hash) {
      // Placeholder project links stay on the portfolio until a URL is supplied.
      event.preventDefault();
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    if (location.hash !== hash) {
      history.pushState(null, '', hash);
    }
    scrollToAnchor(target);
  });
}

for (const event of ['wheel', 'touchstart', 'popstate']) {
  window.addEventListener(event, () => cancelAnimationFrame(scrollFrame), { passive: true });
}
