// Remembers the language somebody chose with the switch, and nothing else.
for (const link of document.querySelectorAll('.languages a')) {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem('zukumi-language', link.hreflang);
    } catch {
      // The browser blocks the storage. The chosen page opens all the same.
    }
  });
}
