const BASE_URL = 'https://your-energy.b.goit.study/api';

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function fetchQuote() {
  return request('/quote');
}

export function fetchFilters({ filter = 'Muscles', page = 1, limit = 12 } = {}) {
  const params = new URLSearchParams({
    filter,
    page: String(page),
    limit: String(limit),
  });
  return request(`/filters?${params.toString()}`);
}

export function fetchExercises({
  bodypart = '',
  muscles = '',
  equipment = '',
  keyword = '',
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (bodypart) params.set('bodypart', bodypart);
  if (muscles) params.set('muscles', muscles);
  if (equipment) params.set('equipment', equipment);
  if (keyword) params.set('keyword', keyword);

  return request(`/exercises?${params.toString()}`);
}

export function fetchExerciseById(id) {
  return request(`/exercises/${encodeURIComponent(id)}`);
}

export function patchExerciseRating(id, { rate, email, review }) {
  return request(`/exercises/${encodeURIComponent(id)}/rating`, {
    method: 'PATCH',
    body: JSON.stringify({
      rate: Number(rate),
      email,
      review,
    }),
  });
}

export function postSubscription(email) {
  return request('/subscription', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
