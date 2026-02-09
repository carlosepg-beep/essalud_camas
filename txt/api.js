const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const port = 3000;

const dataPath =
  "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\data\\processedData.json";
const estanciaDataPath =
  "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\data\\estanciaData.json";

app.use(express.json());

app.get("/api/estancia-datos", async (req, res) => {
  try {
    const data = await fs.readFile(estanciaDataPath, "utf-8");
    const jsonData = JSON.parse(data);
    res.json(jsonData);
  } catch (error) {
    console.error("Error al leer los datos de estancia al servicio:", error);
    res.status(500).send("Error al leer los datos de estancia al servicio.");
  }
});

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});

app.get("/api/estancia-datos", async (req, res) => {
  try {
    const data = await fs.readFile(estanciaDataPath, "utf-8");
    const jsonData = JSON.parse(data);
    res.json(jsonData);
  } catch (error) {
    console.error("Error al leer los datos de estancia al servicio:", error);
    res.status(500).send("Error al leer los datos de estancia al servicio.");
  }
});

app.post("/api/insertar-datos", async (req, res) => {
  try {
    const newData = req.body;
    await fs.writeFile(dataPath, JSON.stringify(newData, null, 2));
    res.status(200).send("Datos insertados correctamente.");
  } catch (error) {
    console.error("Error al insertar los datos:", error);
    res.status(500).send("Error al insertar los datos.");
  }
});

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});