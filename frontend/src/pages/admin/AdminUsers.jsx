import React, { useCallback, useEffect, useState } from 'react';
import SortableTable from '../../components/common/SortableTable';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import UserDetailModal from './UserDetailModal';
import useSort from '../../hooks/useSort';
import * as adminApi from '../../api/adminApi';
import { validateUserForm } from '../../utils/validators';

const INITIAL_FILTERS = { name: '', email: '', address: '', role: '' };
const INITIAL_FORM = { name: '', email: '', address: '', password: '', role: 'NORMAL_USER' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { sortBy, order, toggleSort } = useSort('name', 'asc');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await adminApi.fetchUsers({ ...filters, sortBy, order });
      setUsers(data.users);
    } catch (err) {
      setErrorMsg('Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const errors = validateUserForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await adminApi.createUserAsAdmin(form);
      setShowCreateForm(false);
      setForm(INITIAL_FORM);
      await loadUsers();
    } catch (err) {
      if (err.response?.data?.errors) setFormErrors(err.response.data.errors);
      else setFormErrors({ form: err.response?.data?.message || 'Could not create user.' });
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (row) => row.role.replace('_', ' ') },
    {
      key: 'actions',
      label: 'Details',
      sortable: false,
      render: (row) => (
        <button className="btn btn-small btn-secondary" onClick={() => setSelectedUserId(row.id)}>
          View
        </button>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header-row">
        <h2>Manage Users</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateForm(true)}>+ New User</button>
      </div>

      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <div className="filters-row">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilterChange} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilterChange} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilterChange} />
        <select name="role" value={filters.role} onChange={handleFilterChange}>
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="NORMAL_USER">Normal User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <SortableTable columns={columns} rows={users} sortBy={sortBy} order={order} onSort={toggleSort} />
      )}

      {selectedUserId && (
        <UserDetailModal userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}

      {showCreateForm && (
        <Modal title="Create New User" onClose={() => setShowCreateForm(false)}>
          <form onSubmit={handleCreateUser}>
            {formErrors.form && <div className="alert alert-error">{formErrors.form}</div>}
            <FormField label="Name (20-60 chars)" name="name" value={form.name} onChange={handleFormChange} error={formErrors.name} />
            <FormField label="Email" name="email" type="email" value={form.email} onChange={handleFormChange} error={formErrors.email} />
            <FormField label="Address (max 400 chars)" name="address" as="textarea" rows={3} value={form.address} onChange={handleFormChange} error={formErrors.address} />
            <FormField label="Password" name="password" type="password" value={form.password} onChange={handleFormChange} error={formErrors.password} />
            <div className="form-field">
              <label htmlFor="role">Role</label>
              <select id="role" name="role" value={form.role} onChange={handleFormChange}>
                <option value="NORMAL_USER">Normal User</option>
                <option value="ADMIN">System Administrator</option>
                <option value="STORE_OWNER">Store Owner</option>
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreateForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
