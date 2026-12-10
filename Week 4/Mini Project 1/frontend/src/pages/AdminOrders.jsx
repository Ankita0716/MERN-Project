import { Fragment, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import Loading from '../components/Loading';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, getStatusClass } from '../utils/format';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const AdminOrders = () => {
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/orders', { params });
      setOrders(res.data.orders || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? res.data.order : order))
      );
      showToast(`Order status updated to ${newStatus}.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update order status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container admin-layout">
      <AdminSidebar />

      <main>
        <div className="section-header" style={{ marginBottom: '18px' }}>
          <div>
            <h1>Order Management</h1>
            <p className="section-subtitle">Review customer orders, shipping info, and update fulfillment status</p>
          </div>
        </div>

        <div className="filters-bar" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
          <input
            type="search"
            className="form-control"
            placeholder="Search by Order ID, customer name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter by order status"
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="panel">
          {loading ? (
            <Loading message="Loading customer orders..." />
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <h3>No orders match your filters</h3>
              <p>Try selecting a different status or clearing the search bar.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items &amp; Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const isExpanded = expandedId === order._id;
                    return (
                      <Fragment key={order._id}>
                        <tr>
                          <td>
                            <div style={{ fontWeight: 700 }}>
                              #{order._id.slice(-8).toUpperCase()}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                              {formatDate(order.createdAt)}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>
                              {order.user?.name || order.shippingAddress?.fullName}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                              {order.user?.email}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700 }}>
                              {formatCurrency(order.totalAmount)}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                              {order.items.length} line item{order.items.length === 1 ? '' : 's'} &bull; COD
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${getStatusClass(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            <select
                              aria-label={`Status for order ${order._id}`}
                              className="form-select"
                              style={{ minWidth: '140px', padding: '6px 10px' }}
                              value={order.status}
                              disabled={updatingId === order._id}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() =>
                                setExpandedId((prev) => (prev === order._id ? null : order._id))
                              }
                            >
                              {isExpanded ? 'Hide' : 'View'}
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${order._id}-details`}>
                            <td colSpan="6" style={{ background: 'var(--surface-muted)', padding: '16px' }}>
                              <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem' }}>
                                <div>
                                  <strong>Full Order ID:</strong> {order._id}
                                </div>
                                <div>
                                  <strong>Shipping To:</strong> {order.shippingAddress.fullName} (
                                  {order.shippingAddress.phone}) &mdash;{' '}
                                  {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                                  {order.shippingAddress.state} {order.shippingAddress.postalCode},{' '}
                                  {order.shippingAddress.country}
                                </div>
                                <div>
                                  <strong>Payment Method:</strong> {order.paymentMethod}
                                </div>
                                <div>
                                  <strong>Ordered Products:</strong>
                                  <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                                    {order.items.map((item, idx) => (
                                      <li key={idx}>
                                        {item.name} &times; {item.quantity} @{' '}
                                        {formatCurrency(item.price)} ={' '}
                                        <strong>
                                          {formatCurrency(item.price * item.quantity)}
                                        </strong>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminOrders;
