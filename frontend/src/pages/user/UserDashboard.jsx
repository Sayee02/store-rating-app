import React, { useEffect, useState, useCallback } from 'react';
import SortableTable from '../../components/common/SortableTable';
import StarRating from '../../components/common/StarRating';
import Modal from '../../components/common/Modal';
import useSort from '../../hooks/useSort';
import * as storeApi from '../../api/storeApi';
import * as ratingApi from '../../api/ratingApi';

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [ratingModalStore, setRatingModalStore] = useState(null);
  const [pendingRating, setPendingRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const { sortBy, order, toggleSort } = useSort('name', 'asc');

  const loadStores = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await storeApi.fetchStores({ search, sortBy, order });
      setStores(data.stores);
    } catch (err) {
      setErrorMsg('Could not load stores. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(loadStores, 300); // light debounce for the search box
    return () => clearTimeout(timer);
  }, [loadStores]);

  const openRatingModal = (store) => {
    setRatingModalStore(store);
    setPendingRating(store.user_rating || 0);
  };

  const handleSaveRating = async () => {
    if (!pendingRating) return;
    setSaving(true);
    try {
      await ratingApi.submitRating(ratingModalStore.id, pendingRating);
      setRatingModalStore(null);
      await loadStores();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not save rating.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'address', label: 'Address' },
    {
      key: 'overall_rating',
      label: 'Overall Rating',
      render: (row) => (
        <span>
          {Number(row.overall_rating).toFixed(1)} <span className="muted">({row.rating_count})</span>
        </span>
      ),
    },
    {
      key: 'user_rating',
      label: 'Your Rating',
      sortable: false,
      render: (row) => (row.user_rating ? `${row.user_rating} / 5` : <span className="muted">Not rated</span>),
    },
    {
      key: 'actions',
      label: 'Action',
      sortable: false,
      render: (row) => (
        <button className="btn btn-small btn-primary" onClick={() => openRatingModal(row)}>
          {row.user_rating ? 'Modify Rating' : 'Rate Store'}
        </button>
      ),
    },
  ];

  return (
    <div className="page-container">
      <h2>Browse Stores</h2>
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <input
        className="search-input"
        type="text"
        placeholder="Search by store name or address..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading stores...</p>
      ) : (
        <SortableTable columns={columns} rows={stores} sortBy={sortBy} order={order} onSort={toggleSort} />
      )}

      {ratingModalStore && (
        <Modal title={`Rate "${ratingModalStore.name}"`} onClose={() => setRatingModalStore(null)}>
          <p>Select a rating from 1 to 5 stars:</p>
          <StarRating value={pendingRating} onChange={setPendingRating} size={32} />
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => setRatingModalStore(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveRating} disabled={saving || !pendingRating}>
              {saving ? 'Saving...' : 'Save Rating'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
