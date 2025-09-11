// Controlador de autenticación
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { createValidationError, createUnauthorizedError, createConflictError } = require('../utils/errors');

// Generar token JWT
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id,
      role: user.role,
      name: user.name
    }, 
    process.env.JWT_SECRET, 
    { expiresIn: '2h' } // Token válido por 2 horas
  );
};

// Registro de nuevo usuario
const register = async (req, res, next) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { name, email, password, role } = req.body;
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return next(createConflictError('El email ya está registrado'));
    }
    
    // Encriptar contraseña con bcrypt (10 salt rounds)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    // Crear nuevo usuario
    const user = new User({
      name,
      email,
      passwordHash,
      role
    });
    
    await user.save();
    
    // Generar token
    const token = generateToken(user);
    
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: userResponse
    });
    
  } catch (error) {
    next(error);
  }
};

// Inicio de sesión
const login = async (req, res, next) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { email, password } = req.body;
    
    // Buscar usuario por email
    const user = await User.findOne({ email });
    
    if (!user) {
      return next(createUnauthorizedError('Credenciales inválidas'));
    }
    
    // Comparar contraseña con bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    
    if (!isPasswordValid) {
      return next(createUnauthorizedError('Credenciales inválidas'));
    }
    
    // Generar token
    const token = generateToken(user);
    
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: userResponse
    });
    
  } catch (error) {
    next(error);
  }
};

// Obtener perfil del usuario autenticado
const me = async (req, res, next) => {
  try {
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    };
    
    res.json({
      user: userResponse
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  me
};
