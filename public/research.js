(() => {
  const viewer = document.getElementById('research-viewer');
  const title = document.getElementById('research-viewer-title');
  const detail = viewer.querySelector('.research-detail');

  document.querySelectorAll('#projects .research-zoom').forEach((button) => {
    button.addEventListener('click', () => {
      const crop = button.querySelector('.research-crop');
      title.textContent = button.textContent.trim() || button.nextElementSibling.textContent;
      detail.replaceChildren(crop.cloneNode(true));
      // Some browsers don't focus buttons on tap. Restore focus here on close.
      button.focus({ preventScroll: true });
      viewer.showModal();
    });
  });

  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
})();
