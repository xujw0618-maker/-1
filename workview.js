const view = document.querySelector('.workview');
const film = view.querySelector('video');
view.querySelector('summary').addEventListener('click', event => {
  event.preventDefault();
  view.open = !view.open;
  if (view.open) {
    film.play().catch(() => { /* Native playback controls remain available. */ });
    film.scrollIntoView({block:'nearest'});
  } else {
    film.pause();
  }
});
