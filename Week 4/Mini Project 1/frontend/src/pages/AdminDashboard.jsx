import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import Loading from '../components/Loading';
import { formatCurrency, formatDate, getStatusClass } from '../utils/format';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/orders/admin/stats');
        setStats(res.data.stats);
        setRecentOrders(res.data.recentOrders || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="container admin-layout">
      <AdminSidebar />

      <main>
        <div className="section-header" style={{ marginBottom: '20px' }}>
          <div>
            <h1>Admin Dashboard</h1>
            <p className="section-subtitle">Store metrics, inventory, and recent order activity</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/admin/products" className="btn btn-primary btn-sm">
              + Manage Products
            </Link>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">
              View All Orders
            </Link>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading dashboard metrics..." />
        ) : error ? (
          <div className="form-error">{error}</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Products</div>
                <div className="stat-value">{stats.totalProducts}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Orders</div>
                <div className="stat-value">{stats.totalOrders}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Customers</div>
                <div className="stat-value">{stats.totalCustomers}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Pending Orders</div>
                <div className="stat-value" style={{ color: 'var(--warning)' }}>
                  {stats.pendingOrders}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Order Volume</div>
                <div className="stat-value" style={{ color: 'var(--secondary)' }}>
                  {formatCurrency(stats.totalRevenue)}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="section-header" style={{ marginBottom: '14px' }}>
                <h2 style={{ fontSize: '1.2rem' }}>Recent Orders</h2>
                <Link to="/admin/orders" className="btn btn-outline btn-sm">
                  Manage Orders &rarr;
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                  No customer orders have been placed yet.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td style={{ fontWeight: 600 }}>
                            #{order._id.slice(-8).toUpperCase()}
                          </td>
                          <td>
                            <div>{order.user?.name || order.shippingAddress?.fullName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                              {order.user?.email}
                            </div>
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                          <td style={{ fontWeight: 700 }}>{formatCurrency(order.totalAmount)}</td>
                          <td>
                            <span className={`status-badge ${getStatusClass(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
