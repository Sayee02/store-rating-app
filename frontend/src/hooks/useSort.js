import { useState, useCallback } from 'react';

/**
 * Tracks { sortBy, order } state and exposes a toggler for column headers.
 * Clicking the same column flips ASC <-> DESC; clicking a new column resets to ASC.
 */
export default function useSort(initialSortBy = 'name', initialOrder = 'asc') {
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [order, setOrder] = useState(initialOrder);

  const toggleSort = useCallback(
    (column) => {
      setSortBy((prevSortBy) => {
        if (prevSortBy === column) {
          setOrder((prevOrder) => (prevOrder === 'asc' ? 'desc' : 'asc'));
          return prevSortBy;
        }
        setOrder('asc');
        return column;
      });
    },
    []
  );

  return { sortBy, order, toggleSort };
}
