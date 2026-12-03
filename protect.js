// Light deterrents only: they stop casual saving, not a determined visitor.
(function () {
  function isImage(el) {
    return el && (el.tagName === 'IMG' || (el.closest && el.closest('figure')));
  }
  document.addEventListener('contextmenu', function (e) {
    if (isImage(e.target)) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (isImage(e.target)) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) e.preventDefault();
  });
})();
