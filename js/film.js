import { all, calm } from './utils.js';

if (!calm && 'IntersectionObserver' in window) all('.film').forEach(film => {
  let video = film.querySelector('video');
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) {
      video.pause();
      return;
    }
    let attempt = video.play();
    if (attempt) attempt.catch(() => {});
  }).observe(film);
});
