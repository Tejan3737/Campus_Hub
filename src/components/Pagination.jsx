export function Pagination({
  page,
  pageCount,
  onPageChange,
  startIndex,
  endIndex,
  totalItems,
}) {
  if (pageCount <= 1) return null;

  return (
    <nav className="pagination" aria-label="List pages">
      <span className="pagination-summary">
        Showing {startIndex}-{endIndex} of {totalItems}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          Previous
        </button>
        <span aria-current="page">
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount}
          aria-label="Next page"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
