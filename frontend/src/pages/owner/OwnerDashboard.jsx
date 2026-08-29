import React, { useEffect, useState } from 'react';
import SortableTable from '../../components/common/SortableTable';
import useSort from '../../hooks/useSort';
import * as storeApi from '../../api/storeApi';

export default function OwnerDashboard() {
  const [store, setStore] = useState(null);
  const [raters, setRaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const { sortBy, order, toggleSort } = useSort('updated_at', 'desc');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg('');
      try {
        const storeRes = await storeApi.fetchMyStore();
        setStore(storeRes.data.store);
        const ratersRes = await storeApi.fetchStoreRaters(storeRes.data.store.id);
        setRaters(ratersRes.data.raters);
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Could not load your store data.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const sortedRaters = [...raters].sort((a, b) => {
    const dir = order === 'asc' ? 1 : -1;
    if (sortBy === 'rating') return (a.rating - b.rating) * dir;
    if (a[sortBy] < b[sortBy]) return -1 * dir;
    if (a[sortBy] > b[sortBy]) return 1 * dir;
    return 0;
  });

  const columns = [
    { key: 'name', label: 'User Name' },
    { key: 'email', label: 'Email' },
    { key: 'rating', label: 'Rating', render: (row) => `${row.rating} / 5` },
    {
      key: 'updated_at',
      label: 'Submitted / Updated',
      render: (row) => new Date(row.updated_at).toLocaleString(),
    },
  ];

  if (loading) return <div className="page-container"><p>Loading...</p></div>;
  if (errorMsg) return <div className="page-container"><div className="alert alert-error">{errorMsg}</div></div>;

  return (
    <div className="page-container">
      <h2>{store?.name}</h2>
      <div className="metrics-row">
        <div className="metric-card">
          <span className="metric-value">{Number(store?.overall_rating).toFixed(1)}</span>
          <span className="metric-label">Average Rating</span>
        </div>
        <div className="metric-card">
          <span className="metric-value">{store?.rating_count}</span>
          <span className="metric-label">Total Ratings</span>
        </div>
      </div>

      <h3>Users Who Rated Your Store</h3>
      <SortableTable
        columns={columns}
        rows={sortedRaters}
        sortBy={sortBy}
        order={order}
        onSort={toggleSort}
        emptyMessage="No ratings submitted yet."
      />
    </div>
  );
}
