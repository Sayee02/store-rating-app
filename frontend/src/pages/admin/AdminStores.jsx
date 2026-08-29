import React, { useCallback, useEffect, useState } from 'react';
import SortableTable from '../../components/common/SortableTable';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import useSort from '../../hooks/useSort';
import * as storeApi from '../../api/storeApi';
import * as adminApi from '../../api/adminApi';
import { validateStoreForm } from '../../utils/validators';

const INITIAL_FORM = { name: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { sortBy, order, toggleSort } = useSort('name', 'asc');

  const loadStores = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await storeApi.fetchStores({ search, sortBy, order });
      setStores(data.stores);
    } catch (err) {
      setErrorMsg('Could not load stores.');
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(loadStores, 300);
    return () => clearTimeout(timer);
  }, [loadStores]);

  const loadOwners = useCallback(async () => {
    try {
      const { data } = await adminApi.fetchUsers({ role: 'STORE_OWNER' });
      setOwners(data.users);
    } catch (err) {
      // Non-fatal: the owner dropdown will just stay empty.
    }
  }, []);

  const openCreateForm = () => {
    loadOwners();
    setForm(INITIAL_FORM);
    setFormErrors({});
    setShowCreateForm(true);
  };

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreateStore = async (e) => {
    e.preventDefault();
    const errors = validateStoreForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await storeApi.createStore({ ...form, ownerId: form.ownerId || null });
      setShowCreateForm(false);
      await loadStores();
    } catch (err) {
      if (err.response?.data?.errors) setFormErrors(err.response.data.errors);
      else setFormErrors({ form: err.response?.data?.message || 'Could not create store.' });
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    {
      key: 'overall_rating',
      label: 'Overall Rating',
      render: (row) => `${Number(row.overall_rating).toFixed(1)} / 5`,
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header-row">
        <h2>Manage Stores</h2>
        <button className="btn btn-primary" onClick={openCreateForm}>+ New Store</button>
      </div>

      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <input
        className="search-input"
        placeholder="Search by store name or address..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading stores...</p>
      ) : (
        <SortableTable columns={columns} rows={stores} sortBy={sortBy} order={order} onSort={toggleSort} />
      )}

      {showCreateForm && (
        <Modal title="Register New Store" onClose={() => setShowCreateForm(false)}>
          <form onSubmit={handleCreateStore}>
            {formErrors.form && <div className="alert alert-error">{formErrors.form}</div>}
            <FormField label="Store Name (20-60 chars)" name="name" value={form.name} onChange={handleFormChange} error={formErrors.name} />
            <FormField label="Email" name="email" type="email" value={form.email} onChange={handleFormChange} error={formErrors.email} />
            <FormField label="Address (max 400 chars)" name="address" as="textarea" rows={3} value={form.address} onChange={handleFormChange} error={formErrors.address} />
            <div className="form-field">
              <label htmlFor="ownerId">Link to Store Owner Account (optional)</label>
              <select id="ownerId" name="ownerId" value={form.ownerId} onChange={handleFormChange}>
                <option value="">-- No owner linked --</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreateForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Store'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
