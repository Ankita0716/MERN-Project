import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import Loading from '../components/Loading';

const Checkout = () => {
  const { user } = useAuth();
  const { cart, cartLoading, fetchCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [paymentMethod] = useState('Cash on Delivery (COD)');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!shippingAddress.fullName.trim()) return 'Full name is required.';
    if (!shippingAddress.phone.trim() || shippingAddress.phone.trim().length < 7) {
      return 'Please enter a valid phone number.';
    }
    if (!shippingAddress.street.trim()) return 'Street address is required.';
    if (!shippingAddress.city.trim()) return 'City is required.';
    if (!shippingAddress.state.trim()) return 'State is required.';
    if (!shippingAddress.postalCode.trim()) return 'Postal code is required.';
    if (!shippingAddress.country.trim()) return 'Country is required.';
    return '';
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        shippingAddress,
        paymentMethod,
      });
      await fetchCart();
      showToast('Order placed successfully! Pay Cash on Delivery.', 'success');
      navigate('/my-orders', { state: { newOrderId: res.data.order?._id } });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order. Please review your cart.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="container section">
        <Loading message="Preparing checkout..." />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Nothing to check out</h3>
          <p>Your shopping cart is empty. Add products before proceeding to checkout.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Checkout</h1>
          <p className="section-subtitle">Enter your delivery details and confirm your COD order</p>
        </div>
      </div>

      <div className="two-col-layout">
        <form className="panel" onSubmit={handlePlaceOrder} noValidate>
          <h3 style={{ marginBottom: '16px' }}>Shipping Address</h3>

          {error && <div className="form-error">{error}</div>}

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                className="form-control"
                value={shippingAddress.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                placeholder="+91 9876543210"
                value={shippingAddress.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="street">Street Address</label>
            <input
              id="street"
              name="street"
              type="text"
              className="form-control"
              placeholder="House/Flat No., Street, Landmark"
              value={shippingAddress.street}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                className="form-control"
                value={shippingAddress.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="state">State / Province</label>
              <input
                id="state"
                name="state"
                type="text"
                className="form-control"
                value={shippingAddress.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                className="form-control"
                value={shippingAddress.postalCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                name="country"
                type="text"
                className="form-control"
                value={shippingAddress.country}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div
            style={{
              marginTop: '18px',
              padding: '16px',
              background: 'var(--secondary-soft)',
              border: '1px solid #b9dacb',
              borderRadius: '10px',
            }}
          >
            <h4 style={{ marginBottom: '6px' }}>Payment Method</h4>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600 }}>
              <input type="radio" name="paymentMethod" value={paymentMethod} checked readOnly />
              <span>Cash on Delivery (COD) — Pay upon delivery (no online charge)</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '22px' }}
            disabled={submitting}
          >
            {submitting ? 'Placing Order...' : `Place COD Order (${formatCurrency(cart.totalAmount)})`}
          </button>
        </form>

        <aside className="panel">
          <h3 style={{ marginBottom: '16px' }}>Order Summary</h3>
          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            {cart.items.map((item) => (
              <div
                key={item.productId}
                style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', fontSize: '0.92rem' }}
              >
                <span>
                  {item.name} <strong>&times; {item.quantity}</strong>
                </span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(cart.subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <span>Cash on Delivery</span>
          </div>
          <div className="summary-total">
            <span>Total Payable (COD)</span>
            <span>{formatCurrency(cart.totalAmount)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
