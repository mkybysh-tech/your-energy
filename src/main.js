import 'modern-normalize/modern-normalize.css';
import { fetchQuote, postSubscription } from './js/api.js';
import { getCachedQuote, saveCachedQuote } from './js/storage.js';
import { initModals } from './js/modals.js';
import { initHomePage } from './js/home.js';
import { initFavoritesPage } from './js/favorites.js';
import { showToast } from './js/toast.js';

function initNavigation() {
  const page = document.body.dataset.page || 'home';
  document.querySelectorAll('[data-nav]').forEach(link => {
    link.classList.toggle('is-active', link.dataset.nav === page);
  });

  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const menu = document.getElementById('mobile-menu');

  function toggleMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  openBtn?.addEventListener('click', () => toggleMenu(true));
  closeBtn?.addEventListener('click', () => toggleMenu(false));
  menu?.addEventListener('click', event => {
    if (event.target === menu) toggleMenu(false);
  });
}

async function initQuoteOfTheDay() {
  const textEl = document.getElementById('quote-text');
  const authorEl = document.getElementById('quote-author');
  if (!textEl || !authorEl) return;

  const cached = getCachedQuote();
  if (cached) {
    textEl.textContent = cached.quote;
    authorEl.textContent = cached.author;
    return;
  }

  try {
    const data = await fetchQuote();
    const quote = data?.quote || 'Consistency beats intensity every single day.';
    const author = data?.author || 'Your Energy';
    textEl.textContent = quote;
    authorEl.textContent = author;
    saveCachedQuote({ quote, author });
  } catch {
    textEl.textContent = 'Don’t think about the start of the race. Think about the ending.';
    authorEl.textContent = 'Usain Bolt';
  }
}

function initSubscriptionForm() {
  const form = document.getElementById('subscribe-form');
  const input = document.getElementById('subscribe-email');
  const btn = document.getElementById('subscribe-btn');
  if (!form || !input || !btn) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const email = input.value.trim();
    const emailPattern = /^\w+(\.\w+)?@[a-zA-Z_]+?\.[a-zA-Z]{2,3}$/;

    if (!emailPattern.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    btn.disabled = true;
    try {
      const result = await postSubscription(email);
      showToast(
        result?.message || "We're excited to have you on board! Subscription confirmed.",
        'success'
      );
      form.reset();
    } catch (error) {
      if (error.status === 409) {
        showToast('This email is already subscribed.', 'info');
      } else {
        showToast(error.message || 'Subscription failed. Try again later.', 'error');
      }
    } finally {
      btn.disabled = false;
    }
  });
}

initNavigation();
initModals();
initQuoteOfTheDay();
initSubscriptionForm();

if (document.body.dataset.page === 'favorites') {
  initFavoritesPage();
} else {
  initHomePage();
}
