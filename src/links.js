/* Optional enhancements: current copyright year, and prev/next arrows for the
   carousel. Without this script the year shows the build year and the
   carousel still scrolls by swipe / trackpad. */
(function () {
  var root = document.querySelector('.vtb-links');
  if (!root) return;
  root.classList.add('vtb-links--js');

  // Copyright year: the build writes the year it ran as a fallback;
  // this keeps it current without a rebuild.
  Array.prototype.forEach.call(root.querySelectorAll('[data-vtb-year]'), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function behavior() { return reduceMotion && reduceMotion.matches ? 'auto' : 'smooth'; }

  var carousels = root.querySelectorAll('.vtb-links__carousel');
  Array.prototype.forEach.call(carousels, function (c) {
    var track = c.querySelector('.vtb-links__track');
    var prev = c.querySelector('.vtb-links__arrow--prev');
    var next = c.querySelector('.vtb-links__arrow--next');
    if (!track || !prev || !next) return;
    function step() {
      var card = track.querySelector('.vtb-links__card');
      return card ? card.getBoundingClientRect().width + 12 : track.clientWidth * 0.8;
    }
    // aria-disabled rather than disabled: a disabled button drops keyboard focus to the page.
    function update() {
      prev.setAttribute('aria-disabled', String(track.scrollLeft <= 2));
      next.setAttribute('aria-disabled', String(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2));
    }
    function go(dir) {
      return function () {
        if ((dir < 0 ? prev : next).getAttribute('aria-disabled') === 'true') return;
        track.scrollBy({ left: dir * step(), behavior: behavior() });
      };
    }
    prev.addEventListener('click', go(-1));
    next.addEventListener('click', go(1));
    // Bring a card fully into view when it receives keyboard focus.
    track.addEventListener('focusin', function (e) {
      var slide = e.target.closest ? e.target.closest('.vtb-links__slide') : null;
      if (!slide) return;
      var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      var left = slide.offsetLeft - track.offsetLeft;
      var view = track.scrollLeft, width = track.clientWidth;
      if (left - pad < view || left + slide.offsetWidth > view + width - pad) {
        track.scrollTo({ left: left - pad, behavior: behavior() });
      }
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
