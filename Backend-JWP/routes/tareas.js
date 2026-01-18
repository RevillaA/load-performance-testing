const express = require('express');
const Tarea = require('../models/Tarea');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Protege todas las rutas
router.use(authMiddleware);

// GET – Listar tareas del usuario
router.get('/', async (req, res) => {
  const tareas = await Tarea.find({ usuario: req.userId });
  res.json(tareas);
});

// POST – Crear tarea
router.post('/', async (req, res) => {
  const { titulo, descripcion } = req.body;

  if (!titulo) {
    return res.status(400).json({ msg: 'El título es obligatorio' });
  }

  const nueva = new Tarea({
    usuario: req.userId,
    titulo,
    descripcion
  });

  await nueva.save();
  res.status(201).json(nueva);
});

// DELETE – Eliminar tarea
router.delete('/:id', async (req, res) => {
  const resultado = await Tarea.deleteOne({
    _id: req.params.id,
    usuario: req.userId
  });

  if (resultado.deletedCount === 0) {
    return res.status(404).json({ msg: 'Tarea no encontrada o no autorizada' });
  }

  res.json({ msg: 'Tarea eliminada' });
});

module.exports = router;