// Each part of the site is a view named in the address, such as #stress.
// Loaded in the head, before the first paint. Without JavaScript every part is shown.
(function () {
  const old = { targets: 'levers', spec: 'method', notes: 'method' }, name = location.hash.slice(1);
  const view = old[name] || name, root = document.documentElement;
  root.dataset.show = ['invoices', 'stress', 'reconcile', 'levers', 'method'].includes(view) ? view : 'calculator';
  root.classList.add('js');
})();
