(() => {
  // An address with an anchor was chosen on purpose, the switch to this language has one as well.
  if (location.hash) return;
  const paths = {{paths}};
  const wanted = [...navigator.languages];
  try {
    wanted.unshift(localStorage.getItem('zukumi-language') ?? '');
  } catch {
    // The browser blocks the storage, so its own languages decide.
  }
  // The exact language first, then the same one in its usual script, then from elsewhere.
  const codes = wanted.flatMap((tag) => {
    try {
      const { language, script } = new Intl.Locale(tag).maximize();
      return [tag, `${language}-${script}`, language].map((code) => code.toLowerCase());
    } catch {
      return [];
    }
  });
  const path = paths[codes.find((code) => Object.hasOwn(paths, code))];
  if (path) location.replace(path);
})();
