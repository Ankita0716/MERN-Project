import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import Loading from '../components/Loading';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';

const DEFAULT_CATEGORIES = [
  'Electronics',
  'Accessories',
  'Home & Living',
  'Apparel',
  'Sports & Outdoors',
];

const INITIAL_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Electronics',
  image: '/images/products/headphones.svg',
  stock: '',
  featured: false,
};

const AdminProducts = () => {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/products', { params });
      setProducts(res.data.products || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
      stock: String(product.stock),
      featured: Boolean(product.featured),
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Image file must be under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.description.trim() || !form.category.trim() || !form.image.trim()) {
      setFormError('Name, description, category, and image are required.');
      return;
    }

    const priceNum = Number(form.price);
    const stockNum = Number(form.stock);

    if (Number.isNaN(priceNum) || priceNum < 0) {
      setFormError('Price must be a valid non-negative number.');
      return;
    }

    if (!Number.isInteger(stockNum) || stockNum < 0) {
      setFormError('Stock must be a valid non-negative whole number.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: priceNum,
        category: form.category.trim(),
        image: form.image.trim(),
        stock: stockNum,
        featured: form.featured,
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated successfully.', 'success');
      } else {
        await api.post('/products', payload);
        showToast('Product created successfully.', 'success');
      }

      setFormOpen(false);
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/products/${product._id}`);
      showToast(`Deleted "${product.name}".`, 'info');
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product.', 'error');
    }
  };

  return (
    <div className="container admin-layout">
      <AdminSidebar />

      <main>
        <div className="section-header" style={{ marginBottom: '18px' }}>
          <div>
            <h1>Product Management</h1>
            <p className="section-subtitle">Add, update, stock, and remove store products</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateForm}>
            + Add New Product
          </button>
        </div>

        {formOpen && (
          <div className="panel" style={{ marginBottom: '24px' }}>
            <div className="section-header" style={{ marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingId ? 'Edit Product' : 'Create New Product'}
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="prod-name">Product Name</label>
                  <input
                    id="prod-name"
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prod-category">Category</label>
                  <select
                    id="prod-category"
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="prod-price">Price ($)</label>
                  <input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prod-stock">Stock Quantity</label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prod-desc">Description</label>
                <textarea
                  id="prod-desc"
                  rows="3"
                  className="form-textarea"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="prod-image">Image URL (or path)</label>
                  <input
                    id="prod-image"
                    type="text"
                    className="form-control"
                    placeholder="/images/products/headphones.svg or https://..."
                    value={form.image}
                    onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prod-image-file">Or Upload Image File</label>
                  <input
                    id="prod-image-file"
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleImageFileChange}
                  />
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  id="prod-featured"
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                />
                <label htmlFor="prod-featured" style={{ margin: 0 }}>
                  Feature this product on the Home page
                </label>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        )}

        <div className="panel" style={{ marginBottom: '18px' }}>
          <input
            type="search"
            className="form-control"
            placeholder="Search products by name, category, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="panel">
          {loading ? (
            <Loading message="Loading products..." />
          ) : products.length === 0 ? (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try clearing your search or create a new product.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{
                              width: '48px',
                              height: '40px',
                              objectFit: 'cover',
                              borderRadius: '6px',
                              border: '1px solid var(--border)',
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{product.name}</div>
                            {product.featured && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td style={{ fontWeight: 700 }}>{formatCurrency(product.price)}</td>
                      <td>
                        <span
                          className={`stock-badge ${
                            product.stock === 0
                              ? 'stock-out'
                              : product.stock <= 5
                                ? 'stock-low'
                                : 'stock-in'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditForm(product)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminProducts;
