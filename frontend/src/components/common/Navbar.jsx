import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const ROLE_HOME = {
  ADMIN: '/admin',
  NORMAL_USER: '/dashboard',
  STORE_OWNER: '/owner',
};

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to={isAuthenticated ? ROLE_HOME[user.role] : '/'} className="navbar-brand">
        Store Rating Platform
      </Link>
      <div className="navbar-links">
        {isAuthenticated ? (
          <>
            <span className="navbar-user">
              {user.name} <span className="role-badge">{user.role.replace('_', ' ')}</span>
            </span>
            {user.role === 'NORMAL_USER' && <Link to="/dashboard">Stores</Link>}
            {user.role === 'ADMIN' && <Link to="/admin">Dashboard</Link>}
            {user.role === 'STORE_OWNER' && <Link to="/owner">My Store</Link>}
            <Link to="/update-password">Update Password</Link>
            <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
