// One video plays at a time: starting one pauses the others.
(function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  videos.forEach(function (video) {
    video.addEventListener('play', function () {
      videos.forEach(function (other) {
        if (other !== video && !other.paused) other.pause();
      });
    });
  });
})();
