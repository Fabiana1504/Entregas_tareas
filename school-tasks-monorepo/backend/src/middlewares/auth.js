// Middleware de autenticación JWT
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createUnauthorizedError, createForbiddenError } = require('../utils/errors');

// Middleware para verificar token JWT
const verifyToken = async (req, res, next) => {
  try {
    // Obtener token del header Authorization: Bearer
    const authHeader = req.headers['authorization'];
    
    // Verificar que existe el header Authorization
    if (!authHeader) {
      return next(createUnauthorizedError('Header Authorization requerido'));
    }
    
    // Verificar formato Bearer <token>
    if (!authHeader.startsWith('Bearer ')) {
      return next(createUnauthorizedError('Formato de token inválido. Use: Bearer <token>'));
    }
    
    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    // Verificar que existe el token
    if (!token) {
      return next(createUnauthorizedError('Token de acceso requerido'));
    }
    
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Buscar usuario en la base de datos
    const user = await User.findById(decoded.id).select('-passwordHash');
    
    if (!user) {
      return next(createUnauthorizedError('Usuario no encontrado'));
    }
    
    // Agregar información del usuario a la request
    req.user = user;
    next();
    
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(createUnauthorizedError('Token inválido'));
    }
    
    if (error.name === 'TokenExpiredError') {
      return next(createUnauthorizedError('Token expirado'));
    }
    
    console.error('Error en autenticación:', error);
    next(error);
  }
};

// Middleware para verificar roles específicos
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createUnauthorizedError('Autenticación requerida'));
    }
    
    if (!roles.includes(req.user.role)) {
      return next(createForbiddenError(`Se requiere uno de los siguientes roles: ${roles.join(', ')}`));
    }
    
    next();
  };
};

module.exports = {
  verifyToken,
  requireRole
};
