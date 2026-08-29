import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as adminApi from '../../api/adminApi';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const { data } = await adminApi.fetchDashboardMetrics();
        setMetrics(data);
      } catch (err) {
        setErrorMsg('Could not load dashboard metrics.');
      }
    }
    load();
  }, []);

  return (
    <div className="page-container">
      <h2>Administrator Dashboard</h2>
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {metrics && (
        <div className="metrics-row">
          <div className="metric-card">
            <span className="metric-value">{metrics.totalUsers}</span>
            <span className="metric-label">Total Users</span>
          </div>
          <div className="metric-card">
            <span className="metric-value">{metrics.totalStores}</span>
            <span className="metric-label">Total Stores</span>
          </div>
          <div className="metric-card">
            <span className="metric-value">{metrics.totalRatings}</span>
            <span className="metric-label">Total Ratings Submitted</span>
          </div>
        </div>
      )}

      <div className="admin-quick-links">
        <Link className="btn btn-primary" to="/admin/users">Manage Users</Link>
        <Link className="btn btn-primary" to="/admin/stores">Manage Stores</Link>
      </div>
    </div>
  );
}
