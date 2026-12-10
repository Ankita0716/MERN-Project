import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { formatCurrency, formatDate, getStatusClass } from '../utils/format';
import Loading from '../components/Loading';

const MyOrders = () => {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/orders/my-orders');
        const list = res.data.orders || [];
        setOrders(list);
        if (location.state?.newOrderId) {
          const match = list.find((o) => o._id === location.state.newOrderId);
          if (match) setSelectedOrder(match);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to fetch your order history.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [location.state]);

  const handleViewDetails = async (orderId) => {
    if (selectedOrder?._id === orderId) {
      setSelectedOrder(null);
      return;
    }
    setDetailLoading(true);
    try {
      const res = await api.get(`/orders/${orderId}`);
      setSelectedOrder(res.data.order);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load order details.');
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <Loading message="Loading your orders..." />
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>My Orders</h1>
          <p className="section-subtitle">Track order progress and review past purchases</p>
        </div>
        <Link to="/products" className="btn btn-outline btn-sm">
          Shop More
        </Link>
      </div>

      {error && <div className="form-error">{error}</div>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No orders placed yet</h3>
          <p>When you place an order, it will appear here with real-time status updates.</p>
          <Link to="/products" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div>
          {orders.map((order) => {
            const isExpanded = selectedOrder?._id === order._id;
            return (
              <article key={order._id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      Order #{order._id.slice(-8).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                      Placed on {formatDate(order.createdAt)} &bull; {order.paymentMethod}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span className={`status-badge ${getStatusClass(order.status)}`}>
                      {order.status}
                    </span>
                    <strong style={{ fontSize: '1.08rem' }}>
                      {formatCurrency(order.totalAmount)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleViewDetails(order._id)}
                    >
                      {isExpanded ? 'Hide Details' : 'Order Details'}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '8px' }}>
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order._id}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.94rem',
                      }}
                    >
                      <span>
                        {item.name} <span style={{ color: 'var(--ink-muted)' }}>&times; {item.quantity}</span>
                      </span>
                      <span style={{ fontWeight: 600 }}>
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {isExpanded && (
                  <div
                    style={{
                      marginTop: '16px',
                      paddingTop: '14px',
                      borderTop: '1px dashed var(--border-strong)',
                      display: 'grid',
                      gap: '10px',
                      fontSize: '0.9rem',
                    }}
                  >
                    {detailLoading ? (
                      <span>Refreshing order details...</span>
                    ) : (
                      <>
                        <div>
                          <strong>Full Order ID:</strong> {selectedOrder._id}
                        </div>
                        <div>
                          <strong>Shipping Address:</strong>{' '}
                          {selectedOrder.shippingAddress.fullName},{' '}
                          {selectedOrder.shippingAddress.street},{' '}
                          {selectedOrder.shippingAddress.city},{' '}
                          {selectedOrder.shippingAddress.state}{' '}
                          {selectedOrder.shippingAddress.postalCode},{' '}
                          {selectedOrder.shippingAddress.country} (Phone:{' '}
                          {selectedOrder.shippingAddress.phone})
                        </div>
                        <div>
                          <strong>Payment:</strong> {selectedOrder.paymentMethod}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
