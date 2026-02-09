const express = require("express");
const path = require("path");
const fs = require("fs").promises;
const os = require("os");

const app = express();
const PORT = 3000;

// Servir archivos estáticos desde la carpeta "public"
app.use(express.static(path.join(__dirname, "../public")));

// Ruta API para obtener los datos filtrados
app.get("/api/datos-filtrados", async (req, res) => {
  try {
    const dataPath = path.join(__dirname, "../txt/data.json");
    const data = await fs.readFile(dataPath, "utf-8");
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los datos" });
  }
});

// Función para obtener la dirección IP local
function getLocalIPAddress() {
  const networkInterfaces = os.networkInterfaces();
  for (const interfaceName in networkInterfaces) {
    const addresses = networkInterfaces[interfaceName];
    for (const address of addresses) {
      if (address.family === "IPv4" && !address.internal) {
        return address.address;
      }
    }
  }
  return "localhost"; // En caso de no encontrar una IP adecuada
}

// Inicia el servidor
app.listen(PORT, "0.0.0.0", () => {
  const ipAddress = getLocalIPAddress();
  console.log(`Servidor corriendo en http://${ipAddress}:${PORT}`);
});
