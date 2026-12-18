export function renderPagination(container, currentPage, totalPages, onPageChange) {
  if (!container) return;
  if (!totalPages || totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  const parts = [];

  parts.push(`
    <button type="button" class="pagination__btn pagination__btn--nav" data-page="1" ${currentPage === 1 ? 'disabled' : ''} aria-label="First page">&laquo;</button>
    <button type="button" class="pagination__btn pagination__btn--nav" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Previous page">&lsaquo;</button>
  `);

  const pagesToShow = getVisiblePages(currentPage, totalPages);
  for (const item of pagesToShow) {
    if (item === '...') {
      parts.push('<span class="pagination__dots">...</span>');
    } else {
      const active = item === currentPage ? 'is-active' : '';
      parts.push(
        `<button type="button" class="pagination__btn ${active}" data-page="${item}" aria-label="Page ${item}" ${active ? 'aria-current="page"' : ''}>${item}</button>`
      );
    }
  }

  parts.push(`
    <button type="button" class="pagination__btn pagination__btn--nav" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Next page">&rsaquo;</button>
    <button type="button" class="pagination__btn pagination__btn--nav" data-page="${totalPages}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Last page">&raquo;</button>
  `);

  container.innerHTML = parts.join('');

  container.onclick = event => {
    const btn = event.target.closest('button[data-page]');
    if (!btn || btn.disabled) return;
    const nextPage = Number(btn.dataset.page);
    if (Number.isNaN(nextPage) || nextPage === currentPage) return;
    onPageChange(nextPage);
  };
}

function getVisiblePages(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}
