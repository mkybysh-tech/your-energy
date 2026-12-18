import { getFavorites, removeFavorite } from './storage.js';
import { renderExercises } from './render.js';
import { openExerciseModal } from './modals.js';
import { showToast } from './toast.js';

export function initFavoritesPage() {
  const listEl = document.getElementById('favorites-list');
  const emptyEl = document.getElementById('favorites-empty');
  if (!listEl || !emptyEl) return;

  function render() {
    const favorites = getFavorites();
    if (!favorites.length) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    renderExercises(listEl, favorites, { showTrash: true });
  }

  listEl.addEventListener('click', event => {
    const trashBtn = event.target.closest('[data-remove-id]');
    if (trashBtn) {
      removeFavorite(trashBtn.dataset.removeId);
      showToast('Removed from favorites');
      render();
      return;
    }

    const startBtn = event.target.closest('[data-exercise-id]');
    if (startBtn) {
      openExerciseModal(startBtn.dataset.exerciseId, {
        onFavoritesUpdated: render,
      });
    }
  });

  render();
}
