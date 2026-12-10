import { NavLink } from 'react-router-dom';

const AdminSidebar = () => {
  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <h3>Admin Panel</h3>
      <nav>
        <NavLink
          to="/admin"
          end
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
        >
          Dashboard Overview
        </NavLink>
        <NavLink
          to="/admin/products"
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
        >
          Manage Products
        </NavLink>
        <NavLink
          to="/admin/orders"
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
        >
          Manage Orders
        </NavLink>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
