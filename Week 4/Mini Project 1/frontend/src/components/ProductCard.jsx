import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const stockLabel =
    product.stock === 0
      ? 'Out of stock'
      : product.stock <= 5
        ? `Only ${product.stock} left`
        : `${product.stock} in stock`;

  const stockClass =
    product.stock === 0
      ? 'stock-out'
      : product.stock <= 5
        ? 'stock-low'
        : 'stock-in';

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product._id, 1);
      showToast(`${product.name} added to cart.`, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not add item to cart.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-category-tag">{product.category}</span>
      </Link>

      <div className="product-card-body">
        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <div className="product-meta-row">
          <span className="product-price">{formatCurrency(product.price)}</span>
          <span className={`stock-badge ${stockClass}`}>{stockLabel}</span>
        </div>

        <div className="product-card-actions">
          <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm">
            Details
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={product.stock === 0 || adding}
            onClick={handleAddToCart}
          >
            {product.stock === 0 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
