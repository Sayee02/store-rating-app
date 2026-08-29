import React from 'react';

/**
 * Generic table with clickable, sort-toggling column headers.
 *
 * columns: [{ key, label, sortable=true, render?(row) }]
 * rows: array of data objects
 * sortBy / order / onSort: wired to a useSort() instance
 */
export default function SortableTable({ columns, rows, sortBy, order, onSort, emptyMessage = 'No records found.' }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.sortable === false ? '' : 'sortable-header'}
                onClick={() => col.sortable !== false && onSort(col.key)}
              >
                {col.label}
                {col.sortable !== false && sortBy === col.key && (
                  <span className="sort-indicator">{order === 'asc' ? ' \u25B2' : ' \u25BC'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="empty-row">{emptyMessage}</td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={row.id ?? i}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
