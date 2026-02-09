import fetch from "node-fetch";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const apiUrl = "http://localhost:3000/api/datos-filtrados";

// Obtener la ruta absoluta de `data.json`
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, "../txt/data.json");

// Función que verifica si la API devuelve los datos actualizados
const checkApiUpdate = async () => {
  try {
    // Solicitud a la API
    const response = await fetch(apiUrl);
    const apiData = await response.json();

    // Lee el archivo local data.json
    const fileData = await fs.readFile(dataPath, "utf-8");
    const jsonData = JSON.parse(fileData);

    // Comparación de datos
    console.log("Datos actuales de la API:", apiData);
    console.log("Datos actuales en data.json:", jsonData);

    // Compara si los datos son iguales
    const apiDataString = JSON.stringify(apiData);
    const jsonDataString = JSON.stringify(jsonData);

    if (apiDataString === jsonDataString) {
      console.log(
        "✅ Los datos de la API están actualizados con el archivo local."
      );
    } else {
      console.log("⚠️ Los datos de la API no coinciden con el archivo local.");
    }

    console.log("--------------------------------------------------");
  } catch (error) {
    console.error("Error al obtener o comparar datos:", error);
  }
};

// Llama a la función cada minuto para verificar la actualización
setInterval(checkApiUpdate, 60000); // 60000 ms = 1 minuto

// Ejecuta la primera verificación inmediatamente
checkApiUpdate();
