import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import Loading from '../components/Loading';

const Cart = () => {
  const { cart, cartLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState(null);

  const handleQtyChange = async (productId, newQty) => {
    setBusyId(productId);
    try {
      await updateQuantity(productId, newQty);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update quantity.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId, name) => {
    setBusyId(productId);
    try {
      await removeFromCart(productId);
      showToast(`${name} removed from cart.`, 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to remove item.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleClear = async () => {
    setBusyId('clear');
    try {
      await clearCart();
      showToast('Shopping cart cleared.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to clear cart.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (cartLoading) {
    return (
      <div className="container section">
        <Loading message="Loading your shopping cart..." />
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Shopping Cart</h1>
          <p className="section-subtitle">
            {cart.totalItems} item{cart.totalItems === 1 ? '' : 's'} in your cart
          </p>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={busyId === 'clear'}
            onClick={handleClear}
          >
            Clear Cart
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Explore our product catalog and add items to begin your order.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="panel">
            {cart.items.map((item) => {
              const isBusy = busyId === item.productId;
              return (
                <div key={item.productId} className="cart-item">
                  <Link to={`/products/${item.productId}`}>
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                  </Link>

                  <div>
                    <Link
                      to={`/products/${item.productId}`}
                      style={{ fontWeight: 700, fontSize: '1.02rem' }}
                    >
                      {item.name}
                    </Link>
                    <div style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', marginTop: '3px' }}>
                      Unit Price: {formatCurrency(item.price)} &bull; Available Stock: {item.stock}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
                      <div className="qty-selector">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          disabled={isBusy || item.quantity <= 1}
                          onClick={() => handleQtyChange(item.productId, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          disabled={isBusy || item.quantity >= item.stock}
                          onClick={() => handleQtyChange(item.productId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isBusy}
                        onClick={() => handleRemove(item.productId, item.name)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1.08rem', textAlign: 'right' }}>
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="panel">
            <h3 style={{ marginBottom: '16px' }}>Order Summary</h3>
            <div className="summary-row">
              <span>Items ({cart.totalItems})</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>Free</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{formatCurrency(cart.totalAmount)}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '20px' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
            <Link
              to="/products"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '10px' }}
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
