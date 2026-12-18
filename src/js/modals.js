import { fetchExerciseById, patchExerciseRating } from './api.js';
import { addFavorite, isFavorite, removeFavorite } from './storage.js';
import { renderExerciseModalContent } from './render.js';
import { showToast } from './toast.js';

let currentExercise = null;
let selectedRating = 0;
let onFavoritesUpdatedCallback = null;

function setBodyScroll(locked) {
  document.body.style.overflow = locked ? 'hidden' : '';
}

function openBackdrop(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  setBodyScroll(true);
}

function closeBackdrop(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = true;
  const anyOpen = [...document.querySelectorAll('.modal-backdrop')].some(
    el => !el.hidden
  );
  if (!anyOpen) setBodyScroll(false);
}

function updateStarsUI(value) {
  const scoreEl = document.getElementById('rating-score');
  if (scoreEl) scoreEl.textContent = Number(value).toFixed(1);
  document.querySelectorAll('.rating-stars__btn').forEach(btn => {
    const rate = Number(btn.dataset.rate);
    btn.classList.toggle('is-active', rate <= value);
  });
}

export async function openExerciseModal(id, { onFavoritesUpdated } = {}) {
  onFavoritesUpdatedCallback = onFavoritesUpdated || null;
  const content = document.getElementById('exercise-modal-content');
  if (!content) return;

  content.innerHTML = '<div class="catalog__loader"><span class="spinner"></span><span>Loading...</span></div>';
  openBackdrop('exercise-modal');

  try {
    const exercise = await fetchExerciseById(id);
    currentExercise = exercise;
    content.innerHTML = renderExerciseModalContent(
      exercise,
      isFavorite(exercise._id)
    );

    const favBtn = document.getElementById('toggle-favorite-btn');
    favBtn?.addEventListener('click', () => {
      if (!currentExercise) return;
      if (isFavorite(currentExercise._id)) {
        removeFavorite(currentExercise._id);
        favBtn.querySelector('span').textContent = 'Add to favorites';
        showToast('Removed from favorites');
      } else {
        addFavorite(currentExercise);
        favBtn.querySelector('span').textContent = 'Remove from favorites';
        showToast('Added to favorites', 'success');
      }
      onFavoritesUpdatedCallback?.();
    });

    const ratingBtn = document.getElementById('open-rating-btn');
    ratingBtn?.addEventListener('click', () => {
      selectedRating = 0;
      updateStarsUI(0);
      document.getElementById('rating-form')?.reset();
      closeBackdrop('exercise-modal');
      openBackdrop('rating-modal');
    });
  } catch (error) {
    content.innerHTML = `<p class="catalog__empty">Could not load exercise details: ${error.message}</p>`;
  }
}

export function initModals() {
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.closeModal;
      closeBackdrop(targetId);
      if (targetId === 'rating-modal' && currentExercise) {
        openBackdrop('exercise-modal');
      }
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', event => {
      if (event.target === backdrop) {
        closeBackdrop(backdrop.id);
        if (backdrop.id === 'rating-modal' && currentExercise) {
          openBackdrop('exercise-modal');
        }
      }
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const ratingModal = document.getElementById('rating-modal');
    const exerciseModal = document.getElementById('exercise-modal');
    if (ratingModal && !ratingModal.hidden) {
      closeBackdrop('rating-modal');
      if (currentExercise) openBackdrop('exercise-modal');
    } else if (exerciseModal && !exerciseModal.hidden) {
      closeBackdrop('exercise-modal');
    }
  });

  document.querySelectorAll('input[name="rate"]').forEach(radio => {
    radio.addEventListener('change', () => {
      selectedRating = Number(radio.value);
      updateStarsUI(selectedRating);
    });
  });

  const ratingForm = document.getElementById('rating-form');
  ratingForm?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!currentExercise) return;

    const email = document.getElementById('rating-email').value.trim();
    const review = document.getElementById('rating-review').value.trim();
    const submitBtn = document.getElementById('rating-submit');

    if (selectedRating < 1 || selectedRating > 5) {
      showToast('Please select a rating from 1 to 5 stars.', 'error');
      return;
    }

    const emailPattern = /^\w+(\.\w+)?@[a-zA-Z_]+?\.[a-zA-Z]{2,3}$/;
    if (!emailPattern.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    if (!review) {
      showToast('Please write a short comment.', 'error');
      return;
    }

    submitBtn.disabled = true;
    try {
      await patchExerciseRating(currentExercise._id, {
        rate: selectedRating,
        email,
        review,
      });
      showToast('Thank you! Your rating has been submitted.', 'success');
      ratingForm.reset();
      selectedRating = 0;
      updateStarsUI(0);
      closeBackdrop('rating-modal');
      if (currentExercise) {
        openBackdrop('exercise-modal');
      }
    } catch (error) {
      showToast(error.message || 'Could not submit rating.', 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });
}
