/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} allowedRoles List of roles permitted (e.g. 'ADMIN', 'INSTRUCTOR', 'STUDENT')
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication context missing.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to roles [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`,
      });
    }

    next();
  };
}

module.exports = {
  authorizeRoles,
};
