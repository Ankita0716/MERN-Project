/**
 * Footer Component
 * Demonstrates passing copyright information and notes through props.
 */
function Footer({ copyrightText, note }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="footer-copyright">{copyrightText}</p>
        {note && <p className="footer-note">{note}</p>}
      </div>
    </footer>
  );
}

export default Footer;
