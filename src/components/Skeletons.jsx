export function SkeletonGrid({
  count = 6,
  className = "",
  itemClassName = "",
}) {
  return (
    <div
      className={`skeleton-grid ${className}`.trim()}
      aria-label="Loading content"
      aria-busy="true"
      role="status"
    >
      {Array.from({ length: count }, (_, index) => (
        <article
          className={`skeleton-card ${itemClassName}`.trim()}
          key={index}
          aria-hidden="true"
        >
          <div className="skeleton-shape skeleton-media" />
          <div className="skeleton-content">
            <div className="skeleton-shape skeleton-line skeleton-line-wide" />
            <div className="skeleton-shape skeleton-line" />
            <div className="skeleton-shape skeleton-line skeleton-line-short" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 5, className = "" }) {
  return (
    <div
      className={`skeleton-rows ${className}`.trim()}
      aria-label="Loading content"
      aria-busy="true"
      role="status"
    >
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true">
          <div className="skeleton-shape skeleton-avatar" />
          <div className="skeleton-row-lines">
            <div className="skeleton-shape skeleton-line skeleton-line-wide" />
            <div className="skeleton-shape skeleton-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonTableRows({ count = 6, columns = 4 }) {
  return Array.from({ length: count }, (_, row) => (
    <tr className="skeleton-table-row" key={row} aria-hidden="true">
      {Array.from({ length: columns }, (_, column) => (
        <td key={column}>
          <div className="skeleton-shape skeleton-line" />
        </td>
      ))}
    </tr>
  ));
}
