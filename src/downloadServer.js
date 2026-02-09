const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3002; // Cambia el puerto a 3002

// Habilitar CORS para todas las solicitudes
app.use(cors());

// Ruta del archivo a descargar
const filePath = path.join(__dirname, '../public/js/USUARIOS.xlsx');

app.get('/download', (req, res) => {
  res.download(filePath, 'USUARIOS.xlsx', (err) => {
    if (err) {
      console.error('Error al descargar el archivo:', err);
      res.status(500).send('Error al descargar el archivo');
    }
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Servidor de descarga escuchando en http://0.0.0.0:${port}`);
});
