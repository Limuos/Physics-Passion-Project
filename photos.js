// Photo loader: tries several file extensions for each photo.
// Falls back to the drawn illustration if no file is found.
// Covers the homepage cards AND the Post 1 photos (img.ph).
(function () {
  var exts = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  document.querySelectorAll('.passion .media img, img.ph').forEach(function (img) {
    var base = (img.getAttribute('src') || '').replace(/\.[a-z]+$/i, '');
    var i = 0;
    img.onerror = function () {
      i++;
      if (i < exts.length) { img.src = base + '.' + exts[i]; }
      else { img.style.display = 'none'; }
    };
    img.src = base + '.' + exts[0];
  });
})();
