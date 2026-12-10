import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>VerveCart</h4>
            <p style={{ margin: 0, maxWidth: '340px' }}>
              Thoughtfully curated everyday electronics, apparel, homeware, and outdoor gear with
              transparent Cash on Delivery checkout.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <div style={{ display: 'grid', gap: '6px' }}>
              <Link to="/products">All Products</Link>
              <Link to="/products?category=Electronics">Electronics</Link>
              <Link to="/products?category=Home%20%26%20Living">Home & Living</Link>
              <Link to="/products?category=Apparel">Apparel</Link>
            </div>
          </div>
          <div>
            <h4>Account</h4>
            <div style={{ display: 'grid', gap: '6px' }}>
              <Link to="/cart">Shopping Cart</Link>
              <Link to="/my-orders">Order Tracking</Link>
              <Link to="/login">Customer Login</Link>
              <Link to="/register">Create Account</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} VerveCart. Week 4 Mini Project 1.</span>
          <span>Payment supported: Cash on Delivery (COD)</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
