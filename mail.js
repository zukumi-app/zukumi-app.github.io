// Turns the written address into a link.
for (const place of document.querySelectorAll('.mail')) {
  const link = document.createElement('a');
  link.textContent = place.textContent.trim();
  link.href = `mailto:${link.textContent}`;
  place.replaceChildren(link);
}
