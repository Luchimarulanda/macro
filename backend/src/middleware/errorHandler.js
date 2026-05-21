const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.code === '23505') {
    return res.status(409).json({ message: 'El correo electrónico ya está registrado' });
  }

  if (err.code === '23503') {
    return res.status(400).json({ message: 'Referencia inválida' });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Error interno del servidor',
  });
};

module.exports = { errorHandler };
