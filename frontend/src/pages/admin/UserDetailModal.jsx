import React, { useEffect, useState } from 'react';
import Modal from '../../components/common/Modal';
import * as adminApi from '../../api/adminApi';

export default function UserDetailModal({ userId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await adminApi.fetchUserById(userId);
        setDetail(data);
      } catch (err) {
        setErrorMsg('Could not load user details.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId]);

  return (
    <Modal title="User Details" onClose={onClose}>
      {loading && <p>Loading...</p>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
      {detail && (
        <div className="user-detail-body">
          <p><strong>Name:</strong> {detail.user.name}</p>
          <p><strong>Email:</strong> {detail.user.email}</p>
          <p><strong>Address:</strong> {detail.user.address || '—'}</p>
          <p><strong>Role:</strong> {detail.user.role.replace('_', ' ')}</p>
          <p><strong>Joined:</strong> {new Date(detail.user.created_at).toLocaleDateString()}</p>

          {detail.user.role === 'STORE_OWNER' && (
            <div className="owner-store-metrics">
              <h4>Store Rating Metrics</h4>
              {detail.store ? (
                <>
                  <p><strong>Store:</strong> {detail.store.name}</p>
                  <p><strong>Average Rating:</strong> {Number(detail.store.overall_rating).toFixed(1)} / 5</p>
                  <p><strong>Total Ratings:</strong> {detail.store.rating_count}</p>
                </>
              ) : (
                <p className="muted">No store is linked to this owner yet.</p>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
