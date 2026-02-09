// src/app.js
const express = require("express");
const path = require("path");
const scheduleTask = require("./scheduleTask"); // Importa la tarea programada

const app = express();
const PORT = process.env.PORT || 3000;

// Configura la ruta para servir los datos filtrados
app.get("/api/data", (req, res) => {
  res.json(scheduleTask.getData()); // Devuelve los datos procesados
});

// Inicia el servidor
app.listen(PORT, () => {
  console.log(`Servidor en ejecución en http://localhost:${PORT}`);
});

// Inicia la tarea programada
scheduleTask.start();
