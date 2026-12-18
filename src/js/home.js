import { fetchExercises, fetchFilters } from './api.js';
import { renderCategories, renderExercises } from './render.js';
import { renderPagination } from './pagination.js';
import { openExerciseModal } from './modals.js';
import { showToast } from './toast.js';

const state = {
  mode: 'categories', // 'categories' | 'exercises'
  filter: 'Muscles',
  categoryName: '',
  keyword: '',
  page: 1,
  totalPages: 1,
};

function getCategoryLimit() {
  return window.innerWidth < 768 ? 9 : 12;
}

function getExerciseLimit() {
  return window.innerWidth < 768 ? 8 : 10;
}

function filterToQueryKey(filterName) {
  if (filterName === 'Body parts') return 'bodypart';
  if (filterName === 'Equipment') return 'equipment';
  return 'muscles';
}

export function initHomePage() {
  const categoriesList = document.getElementById('categories-list');
  const exercisesList = document.getElementById('exercises-list');
  const loader = document.getElementById('catalog-loader');
  const emptyEl = document.getElementById('catalog-empty');
  const paginationEl = document.getElementById('pagination');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const breadcrumb = document.getElementById('exercises-breadcrumb');
  const categoryLabel = document.getElementById('exercises-category');
  const filterButtons = document.querySelectorAll('.filters__btn');

  if (!categoriesList || !exercisesList) return;

  function setLoading(isLoading) {
    loader.hidden = !isLoading;
    if (isLoading) {
      emptyEl.hidden = true;
    }
  }

  function scrollToSection() {
    document
      .getElementById('exercises-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function loadCategories() {
    state.mode = 'categories';
    state.categoryName = '';
    state.keyword = '';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    breadcrumb.hidden = true;

    categoriesList.hidden = false;
    exercisesList.hidden = true;
    emptyEl.hidden = true;
    setLoading(true);

    try {
      const data = await fetchFilters({
        filter: state.filter,
        page: state.page,
        limit: getCategoryLimit(),
      });
      const results = data?.results || [];
      state.totalPages = data?.totalPages || 1;

      if (!results.length) {
        categoriesList.innerHTML = '';
        emptyEl.hidden = false;
      } else {
        renderCategories(categoriesList, results);
      }

      renderPagination(paginationEl, state.page, state.totalPages, nextPage => {
        state.page = nextPage;
        loadCategories();
        scrollToSection();
      });
    } catch (error) {
      showToast(error.message || 'Failed to load categories.', 'error');
      categoriesList.innerHTML = '';
      emptyEl.hidden = false;
    } finally {
      setLoading(false);
    }
  }

  async function loadExercises() {
    state.mode = 'exercises';
    searchForm.hidden = false;
    breadcrumb.hidden = !state.categoryName;
    categoryLabel.textContent = state.categoryName;

    categoriesList.hidden = true;
    exercisesList.hidden = false;
    emptyEl.hidden = true;
    setLoading(true);

    const queryKey = filterToQueryKey(state.filter);
    const params = {
      [queryKey]: state.categoryName,
      keyword: state.keyword,
      page: state.page,
      limit: getExerciseLimit(),
    };

    try {
      const data = await fetchExercises(params);
      const results = data?.results || [];
      state.totalPages = data?.totalPages || 1;

      if (!results.length) {
        exercisesList.innerHTML = '';
        emptyEl.hidden = false;
      } else {
        renderExercises(exercisesList, results);
      }

      renderPagination(paginationEl, state.page, state.totalPages, nextPage => {
        state.page = nextPage;
        loadExercises();
        scrollToSection();
      });
    } catch (error) {
      showToast(error.message || 'Failed to load exercises.', 'error');
      exercisesList.innerHTML = '';
      emptyEl.hidden = false;
    } finally {
      setLoading(false);
    }
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedFilter = btn.dataset.filter;
      filterButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      state.filter = selectedFilter;
      state.page = 1;
      loadCategories();
    });
  });

  function openCategory(card) {
    if (!card) return;
    state.filter = card.dataset.filter || state.filter;
    state.categoryName = card.dataset.name || '';
    state.keyword = '';
    state.page = 1;
    loadExercises();
  }

  categoriesList.addEventListener('click', event => {
    openCategory(event.target.closest('.category-card'));
  });

  categoriesList.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      const card = event.target.closest('.category-card');
      if (card) {
        event.preventDefault();
        openCategory(card);
      }
    }
  });

  exercisesList.addEventListener('click', event => {
    const startBtn = event.target.closest('[data-exercise-id]');
    if (!startBtn) return;
    openExerciseModal(startBtn.dataset.exerciseId);
  });

  searchInput?.addEventListener('input', () => {
    searchClear.hidden = !searchInput.value.trim();
  });

  searchClear?.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.hidden = true;
    state.keyword = '';
    state.page = 1;
    if (state.categoryName) {
      loadExercises();
    } else {
      loadCategories();
    }
  });

  searchForm?.addEventListener('submit', event => {
    event.preventDefault();
    state.keyword = searchInput.value.trim();
    state.page = 1;
    loadExercises();
  });

  loadCategories();
}
