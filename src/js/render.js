export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderCategories(listEl, items) {
  listEl.innerHTML = items
    .map(
      ({ filter, name, imgURL }) => `
      <li class="category-card" data-filter="${escapeHtml(filter)}" data-name="${escapeHtml(name)}" tabindex="0" role="button" aria-label="Open ${escapeHtml(name)} exercises">
        <img class="category-card__img" src="${escapeHtml(imgURL)}" alt="${escapeHtml(name)}" loading="lazy" />
        <div class="category-card__overlay">
          <h3 class="category-card__name">${escapeHtml(name)}</h3>
          <p class="category-card__filter">${escapeHtml(filter)}</p>
        </div>
      </li>`
    )
    .join('');
}

export function renderExercises(listEl, items, { showTrash = false } = {}) {
  listEl.innerHTML = items
    .map(item => {
      const ratingValue = Number(item.rating ?? 0).toFixed(2).replace(/\.?0+$/, '') || '0';
      const calories = item.burnedCalories ?? 0;
      const time = item.time ?? 3;
      const metaLeft = showTrash
        ? `
          <span class="exercise-card__badge">WORKOUT</span>
          <button type="button" class="exercise-card__trash" data-remove-id="${escapeHtml(item._id)}" aria-label="Remove from favorites">
            <svg width="16" height="16"><use href="./img/icons.svg#icon-trash"></use></svg>
          </button>`
        : `
          <span class="exercise-card__badge">WORKOUT</span>
          <span class="exercise-card__rating">
            ${escapeHtml(ratingValue)}
            <svg width="16" height="16"><use href="./img/icons.svg#icon-star"></use></svg>
          </span>`;

      return `
      <li class="exercise-card">
        <div class="exercise-card__top">
          <div class="exercise-card__meta-left">
            ${metaLeft}
          </div>
          <button type="button" class="exercise-card__start" data-exercise-id="${escapeHtml(item._id)}">
            Start
            <svg width="16" height="16"><use href="./img/icons.svg#icon-arrow-right"></use></svg>
          </button>
        </div>

        <div class="exercise-card__title-row">
          <span class="exercise-card__runner" aria-hidden="true">
            <svg width="14" height="14"><use href="./img/icons.svg#icon-runner"></use></svg>
          </span>
          <h3 class="exercise-card__name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</h3>
        </div>

        <div class="exercise-card__stats">
          <span>Burned calories: <strong>${escapeHtml(calories)} / ${escapeHtml(time)} min</strong></span>
          <span>Body part: <strong>${escapeHtml(item.bodyPart)}</strong></span>
          <span>Target: <strong>${escapeHtml(item.target)}</strong></span>
        </div>
      </li>`;
    })
    .join('');
}

export function renderExerciseModalContent(exercise, favoriteState) {
  const numericRating = Number(exercise.rating ?? 0);
  const roundedStars = Math.round(numericRating);
  const starsHtml = Array.from({ length: 5 }, (_, idx) => {
    const filled = idx < roundedStars ? 'is-filled' : '';
    return `<svg class="exercise-modal__star ${filled}" width="16" height="16"><use href="./img/icons.svg#icon-star"></use></svg>`;
  }).join('');

  return `
    <div class="exercise-modal__media">
      <img src="${escapeHtml(exercise.gifUrl)}" alt="${escapeHtml(exercise.name)}" />
    </div>
    <div class="exercise-modal__info">
      <h2 class="exercise-modal__title" id="exercise-modal-title">${escapeHtml(exercise.name)}</h2>
      <div class="exercise-modal__rating">
        <span>${numericRating.toFixed(1)}</span>
        <div class="exercise-modal__stars">${starsHtml}</div>
      </div>

      <div class="exercise-modal__meta">
        <div class="exercise-modal__meta-item">
          <span>Target</span>
          <strong>${escapeHtml(exercise.target)}</strong>
        </div>
        <div class="exercise-modal__meta-item">
          <span>Body Part</span>
          <strong>${escapeHtml(exercise.bodyPart)}</strong>
        </div>
        <div class="exercise-modal__meta-item">
          <span>Equipment</span>
          <strong>${escapeHtml(exercise.equipment)}</strong>
        </div>
        <div class="exercise-modal__meta-item">
          <span>Popular</span>
          <strong>${escapeHtml(exercise.popularity ?? 0)}</strong>
        </div>
        <div class="exercise-modal__meta-item">
          <span>Burned Calories</span>
          <strong>${escapeHtml(exercise.burnedCalories ?? 0)}/${escapeHtml(exercise.time ?? 3)} min</strong>
        </div>
      </div>

      <p class="exercise-modal__desc">${escapeHtml(exercise.description)}</p>

      <div class="exercise-modal__actions">
        <button type="button" class="btn btn--primary" id="toggle-favorite-btn">
          <span>${favoriteState ? 'Remove from favorites' : 'Add to favorites'}</span>
          <svg width="18" height="18"><use href="./img/icons.svg#icon-heart"></use></svg>
        </button>
        <button type="button" class="btn btn--outline" id="open-rating-btn">
          Give a rating
        </button>
      </div>
    </div>
  `;
}
