const fs = require("fs").promises;
const path = require("path");
const fetchData = require("./automation");
const processDownloadedFile = require("./processData");
const schedule = require("node-schedule");

const downloadPath = "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\txt";

// Función para verificar y crear el directorio si no existe
async function ensureDirectoryExists(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
    console.log(`Directorio verificado o creado: ${dirPath}`);
  } catch (error) {
    console.error(`Error al crear el directorio ${dirPath}:`, error);
  }
}

// Función para eliminar archivos antiguos
async function clearOldFiles() {
  try {
    await ensureDirectoryExists(downloadPath); // Asegura que el directorio exista

    const files = await fs.readdir(downloadPath);
    const txtFiles = files.filter((file) => file.endsWith(".txt")); // Filtra solo archivos .txt

    for (const file of txtFiles) {
      const filePath = path.join(downloadPath, file);
      await fs.unlink(filePath);
      console.log(`Archivo antiguo eliminado: ${file}`);
    }
  } catch (error) {
    console.error("Error al eliminar archivos antiguos:", error);
  }
}

// Función para actualizar y procesar los datos
const updateData = async () => {
  try {
    console.log("Iniciando proceso de actualización de datos...");
    await clearOldFiles(); // Limpia archivos antiguos
    console.log("LIMPIEZA DE DATOS ANTIGUOS CON EXITO...");
    await fetchData(); // Descarga los datos
    await processDownloadedFile(); // Procesa y transforma los datos descargados
    console.log("Proceso de actualización completado con éxito.");
  } catch (error) {
    console.error("Error en la actualización de datos:", error);
  }
};

// Programa la tarea para que se ejecute cada minuto
const start = () => {
  console.log("Iniciando tarea programada para actualizar datos cada minuto.");
  schedule.scheduleJob("*/1 * * * *", async () => {
    console.log("Ejecutando tarea programada...");
    await updateData();
  });
};

// Iniciar el proceso
start();
