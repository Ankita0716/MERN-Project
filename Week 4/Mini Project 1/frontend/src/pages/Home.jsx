import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products');
        const all = res.data.products || [];
        setProducts(all);
        setCategories(res.data.categories || []);
        const featured = all.filter((p) => p.featured);
        setFeaturedProducts(featured.length > 0 ? featured : all.slice(0, 4));
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load store products.');
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-card">
            <div>
              <span className="hero-eyebrow">Curated Essentials • Cash on Delivery</span>
              <h1>Thoughtful gear for desk, home, and everyday carry.</h1>
              <p>
                Explore quality electronics, tactile workspace tools, homeware, and apparel backed
                by real-time stock tracking and simple order management.
              </p>
              <div className="hero-actions">
                <Link to="/products" className="btn btn-primary btn-lg">
                  Browse All Products
                </Link>
                <Link
                  to="/register"
                  className="btn btn-outline btn-lg"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                >
                  Create Account
                </Link>
              </div>
            </div>

            <div className="hero-highlights">
              <div className="hero-highlight-item">
                <strong>Live Inventory Checks</strong>
                <span>Every item quantity is validated against live MongoDB stock.</span>
              </div>
              <div className="hero-highlight-item">
                <strong>Cash on Delivery (COD)</strong>
                <span>Place your order in seconds and pay upon doorstep delivery.</span>
              </div>
              <div className="hero-highlight-item">
                <strong>Order Status Tracking</strong>
                <span>Follow your order from Pending through Delivered in My Orders.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '10px' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Shop by Category</h2>
              <p className="section-subtitle">Jump straight to what you need</p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              View Catalog
            </Link>
          </div>

          <div className="category-strip">
            <button
              type="button"
              className="category-pill active"
              onClick={() => navigate('/products')}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="category-pill"
                onClick={() => navigate(`/products?category=${encodeURIComponent(cat)}`)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="container">
          <Loading message="Loading store catalog..." />
        </div>
      ) : error ? (
        <div className="container">
          <div className="form-error">{error}</div>
        </div>
      ) : (
        <>
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2>Featured Products</h2>
                  <p className="section-subtitle">Hand-picked favorites in stock now</p>
                </div>
                <Link to="/products" className="btn btn-outline btn-sm">
                  See all &rarr;
                </Link>
              </div>

              {featuredProducts.length === 0 ? (
                <div className="empty-state">
                  <h3>No featured products yet</h3>
                  <p>Check back soon or browse the full catalog.</p>
                </div>
              ) : (
                <div className="product-grid">
                  {featuredProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2>Latest Arrivals</h2>
                  <p className="section-subtitle">Fresh additions across all categories</p>
                </div>
                <Link to="/products" className="btn btn-primary btn-sm">
                  Shop Full Store
                </Link>
              </div>

              {products.length === 0 ? (
                <div className="empty-state">
                  <h3>Store catalog is empty</h3>
                  <p>Run the product seed script or add products from the Admin Dashboard.</p>
                </div>
              ) : (
                <div className="product-grid">
                  {products.slice(0, 8).map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Home;
