import { useState } from "react";

export function usePagination(items, pageSize = 8, resetKey = "") {
  const [pageState, setPageState] = useState({ page: 1, resetKey });
  const page = pageState.resetKey === resetKey ? pageState.page : 1;
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const setPage = (nextPage) => setPageState({ page: nextPage, resetKey });

  return {
    pageItems: items.slice(start, start + pageSize),
    page: currentPage,
    pageCount,
    setPage,
    startIndex: items.length ? start + 1 : 0,
    endIndex: Math.min(start + pageSize, items.length),
  };
}
