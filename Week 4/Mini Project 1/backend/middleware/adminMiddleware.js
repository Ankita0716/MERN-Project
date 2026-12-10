const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Forbidden. Admin privileges are required to access this resource.',
    });
  }
  next();
};

module.exports = adminMiddleware;
