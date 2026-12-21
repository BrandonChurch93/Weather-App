// The report stays a plain, selectable outline if clipboard access is unavailable.
(() => {
  const button = document.getElementById('copy-note');
  const note = document.getElementById('note');
  const status = document.getElementById('copy-result');
  if (!button || !note || !status || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(note.textContent.trim());
      status.textContent = 'Outline copied. Paste it into your message. Nothing was sent.';
    } catch {
      status.textContent = 'Select the outline and copy it manually.';
    }
  });
})();
