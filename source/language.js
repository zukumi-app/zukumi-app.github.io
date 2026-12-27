(() => {
  // An address with an anchor was chosen on purpose, the switch to this language has one as well.
  if (location.hash) return;
  const paths = {{paths}};
  let chosen = null;
  try {
    chosen = localStorage.getItem('zukumi-language');
  } catch {
    // The browser blocks the storage, so its own languages decide.
  }
  const wanted = navigator.languages.map((tag) => tag.split('-')[0].toLowerCase());
  const path = paths[[chosen, ...wanted].find((code) => code in paths)];
  if (path) location.replace(path);
})();
