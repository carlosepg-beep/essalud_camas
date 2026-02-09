const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // Permitir todas las solicitudes de origen cruzado
    methods: ["GET", "POST"]
  }
});

const port = 3000;

const dataPath =
  "C:\\Users\\Administrador.SRCF6EEC38AC\\Documents\\GESTION DE LA INFORMACION\\UNIDAD DE INTELIGENCIA PRESTACIONAL\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\data\\processedData.json";
const estanciaDataPath =
  "C:\\Users\\Administrador.SRCF6EEC38AC\\Documents\\GESTION DE LA INFORMACION\\UNIDAD DE INTELIGENCIA PRESTACIONAL\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\data\\estanciaData.json";

app.use(express.json());

app.get("/api/datos-filtrados", async (req, res) => {
  try {
    const data = await fs.readFile(dataPath, "utf-8");
    const jsonData = JSON.parse(data);
    res.json(jsonData);
  } catch (error) {
    console.error("Error al leer los datos procesados:", error);
    res.status(500).send("Error al leer los datos procesados.");
  }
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

    // Emitir actualización en tiempo real a través de Socket.IO
    io.emit("data-updated", newData);
    console.log("Datos actualizados emitidos a través de Socket.IO");
  } catch (error) {
    console.error("Error al insertar los datos:", error);
    res.status(500).send("Error al insertar los datos.");
  }
});

io.on("connection", (socket) => {
  console.log("Nuevo cliente conectado");

  socket.on("disconnect", () => {
    console.log("Cliente desconectado");
  });
});

server.listen(port, () => {
  console.log(`API escuchando en http://10.0.61.75:${port}`);
});