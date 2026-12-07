/* Optional enhancement: prev/next arrows for the carousel.
   Without this script the carousel still scrolls by swipe / trackpad. */
(function () {
  var root = document.querySelector('.vtb-links');
  if (!root) return;
  root.classList.add('vtb-links--js');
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
    function update() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
