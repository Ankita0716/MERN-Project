import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category && category !== 'All') params.category = category;
      if (sort && sort !== 'newest') params.sort = sort;

      const res = await api.get('/products', { params });
      setProducts(res.data.products || []);
      setCategories(res.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, category, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const updateUrlParams = (nextSearch, nextCategory, nextSort) => {
    const next = {};
    if (nextSearch.trim()) next.search = nextSearch.trim();
    if (nextCategory && nextCategory !== 'All') next.category = nextCategory;
    if (nextSort && nextSort !== 'newest') next.sort = nextSort;
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Product Catalog</h1>
          <p className="section-subtitle">
            Browse, search, filter by category, and sort by price
          </p>
        </div>
        {!loading && (
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>
            {products.length} product{products.length === 1 ? '' : 's'} found
          </span>
        )}
      </div>

      <div className="filters-bar">
        <div>
          <label htmlFor="catalog-search" className="sr-only" style={{ display: 'none' }}>
            Search products
          </label>
          <input
            id="catalog-search"
            type="search"
            className="form-control"
            placeholder="Search by product name or keyword..."
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              updateUrlParams(val, category, sort);
            }}
          />
        </div>

        <div>
          <select
            aria-label="Filter by category"
            className="form-select"
            value={category}
            onChange={(e) => {
              const val = e.target.value;
              setCategory(val);
              updateUrlParams(search, val, sort);
            }}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Sort products"
            className="form-select"
            value={sort}
            onChange={(e) => {
              const val = e.target.value;
              setSort(val);
              updateUrlParams(search, category, val);
            }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <Loading message="Searching catalog..." />
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h3>No products match your search</h3>
          <p>
            Try adjusting your keywords, switching category, or resetting all filters.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
