const mongoose = require('mongoose');

const tareaSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  titulo: String,
  descripcion: String,
  estado: {
    type: String,
    enum: ['pendiente', 'en_progreso', 'completada'],
    default: 'pendiente'
  }
});

module.exports = mongoose.model('Tarea', tareaSchema);
