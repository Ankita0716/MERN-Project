import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await deleteAccount();
      setConfirmingDelete(false);
      navigate('/login', { replace: true });
    } catch {
      setDeletingAccount(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <header className="public-topbar">
        <div className="public-topbar-inner">
          <div className="brand-lockup">
            <span className="brand-badge" aria-hidden="true">PG</span>
            <span className="brand-title">PlanGrid</span>
          </div>
          <nav className="public-nav" aria-label="Authentication navigation">
            <NavLink to="/login" className={({ isActive }) => `top-link ${isActive ? 'active' : ''}`}>
              Login
            </NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">
              Register
            </NavLink>
          </nav>
        </div>
      </header>
    );
  }

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U';

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <div className="sidebar-top">
        <div className="brand-lockup">
          <span className="brand-badge" aria-hidden="true">PG</span>
          <div>
            <span className="brand-title">PlanGrid</span>
            <span className="brand-sub">Task Manager</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/tasks/new"
            className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
          >
            + Add Task
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="account-box">
          <span className="account-avatar" aria-hidden="true">{initial}</span>
          <div className="account-meta">
            <strong className="account-name">{user?.name}</strong>
            <span className="account-email">{user?.email}</span>
          </div>
        </div>

        <button type="button" className="btn btn-outline btn-full btn-sm" onClick={handleLogout}>
          Logout
        </button>

        {confirmingDelete ? (
          <div className="sidebar-delete-confirm" role="alert">
            <span>Delete account &amp; all tasks?</span>
            <div className="sidebar-delete-actions">
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
              >
                {deletingAccount ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setConfirmingDelete(false)}
                disabled={deletingAccount}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-danger-outline btn-full btn-sm"
            onClick={() => setConfirmingDelete(true)}
          >
            Delete Account
          </button>
        )}
      </div>
    </aside>
  );
};

export default Navbar;
