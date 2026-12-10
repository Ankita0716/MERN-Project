import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import Loading from '../components/Loading';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.product);
        setQuantity(1);
      } catch (err) {
        setError(err.response?.data?.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product._id, quantity);
      showToast(`Added ${quantity} × ${product.name} to cart.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add product to cart.', 'error');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <Loading message="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Product unavailable</h3>
          <p>{error || 'The requested product could not be found.'}</p>
          <Link to="/products" className="btn btn-primary">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const outOfStock = product.stock === 0;

  return (
    <div className="container section">
      <div style={{ marginBottom: '18px' }}>
        <Link to="/products" className="btn btn-outline btn-sm">
          &larr; Back to Products
        </Link>
      </div>

      <div className="product-details-grid">
        <div className="details-image-box">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="details-info">
          <div>
            <span className="stock-badge stock-in" style={{ marginBottom: '10px', display: 'inline-block' }}>
              {product.category}
            </span>
            <h1>{product.name}</h1>
          </div>

          <div className="details-price">{formatCurrency(product.price)}</div>

          <div>
            {outOfStock ? (
              <span className="stock-badge stock-out">Currently Out of Stock</span>
            ) : product.stock <= 5 ? (
              <span className="stock-badge stock-low">
                Low Stock — Only {product.stock} remaining
              </span>
            ) : (
              <span className="stock-badge stock-in">
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="details-description">{product.description}</p>

          {!outOfStock && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
                  Quantity
                </span>
                <div className="qty-selector">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ alignSelf: 'flex-end', minWidth: '200px' }}
                disabled={adding}
                onClick={handleAddToCart}
              >
                {adding ? 'Adding to Cart...' : 'Add to Cart'}
              </button>
            </div>
          )}

          {outOfStock && (
            <button type="button" className="btn btn-outline btn-lg" disabled>
              Out of Stock
            </button>
          )}

          <div
            style={{
              marginTop: '10px',
              padding: '14px',
              borderRadius: '10px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
              fontSize: '0.88rem',
              color: 'var(--ink-muted)',
            }}
          >
            <strong>Payment:</strong> Cash on Delivery (COD) available at checkout.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
