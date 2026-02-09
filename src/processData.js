console.log("El script processData.js está corriendo...");

const fs = require("fs").promises;
const path = require("path");
const xlsx = require("xlsx");
const axios = require("axios");
console.log("Todos los paquetes están funcionando correctamente.");

const downloadPath = "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\txt";
const gerenciasExcelPath = "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\enlaces\\GERENCIAS.xlsx";
const bloquesExcelPath = "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\enlaces\\BLOQUES.xlsx";
const outputPath = path.join(downloadPath, "data.json");
const estanciaOutputPath = path.join(downloadPath, "estanciaData.json");

// Función para procesar el archivo .txt
async function processDownloadedFile() {
  try {
    console.log("Buscando archivos en:", downloadPath);
    const files = await fs.readdir(downloadPath);
    console.log("Archivos encontrados:", files);

    const txtFile = files.find((file) => file.endsWith(".txt"));
    if (!txtFile) {
      console.error("Archivos encontrados en el directorio:", files);
      throw new Error("No se encontró ningún archivo .txt.");
    }

    const filePath = path.join(downloadPath, txtFile);
    console.log(`Procesando archivo: ${txtFile}`);

    const fileData = await fs.readFile(filePath, "utf-8");
    const lines = fileData.split("\n").filter((line) => line.trim() !== "");
    console.log("Cantidad de líneas en el archivo:", lines.length);
    console.log("Primeras líneas del archivo:", lines.slice(0, 5));

    console.log("Leyendo archivo Excel de Gerencias...");
    const gerenciasWorkbook = xlsx.readFile(gerenciasExcelPath);
    const gerenciasSheet = gerenciasWorkbook.Sheets[gerenciasWorkbook.SheetNames[0]];
    const gerenciasData = xlsx.utils.sheet_to_json(gerenciasSheet);
    console.log("Datos de Gerencias cargados:", gerenciasData.length);

    console.log("Leyendo archivo Excel de Bloques...");
    const bloquesWorkbook = xlsx.readFile(bloquesExcelPath);
    const bloquesSheet = bloquesWorkbook.Sheets[bloquesWorkbook.SheetNames[0]];
    const bloquesData = xlsx.utils.sheet_to_json(bloquesSheet);
    console.log("Datos de Bloques cargados:", bloquesData.length);

    const gerenciaDeptoMap = {};
    gerenciasData.forEach((row) => {
      if (row.CODSERV) {
        const codserv = row.CODSERV.toUpperCase().trim();
        gerenciaDeptoMap[codserv] = {
          gerencia: row.GERENCIA || "vacio",
          departamento: row.DEPARTAMENTO || "vacio",
        };
      }
    });
    console.log("Mapa de Gerencias:", gerenciaDeptoMap);

    const bloquesMap = {};
    bloquesData.forEach((row) => {
      if (row.ESTACION_ENFERMERIA) {
        const estacion = row.ESTACION_ENFERMERIA.toUpperCase().trim();
        bloquesMap[estacion] = {
          piso: row.PISO || "vacio",
          bloque: row.BLOQUE || "vacio",
        };
      }
    });
    console.log("Mapa de Bloques:", bloquesMap);

    const filteredData = lines
      .map((line) => {
        const columns = line.split("|");
        if (columns.length < 15) {
          console.log("Línea descartada por longitud insuficiente:", columns);
          return null;
        }

        const area = columns[1].trim().toUpperCase();
        const tipoCama = columns[8].trim().toUpperCase();
        if (area !== "HOSPITALIZACION" || (tipoCama !== "CAMA" && tipoCama !== "INCUBADORA")) {
          console.log("Línea descartada por filtros:", columns);
          return null;
        }

        const codServicio = columns[2].trim().toUpperCase();
        const estacionEnfermeria = columns[4].trim().toUpperCase();
        const gerenciaDepto = gerenciaDeptoMap[codServicio] || { gerencia: "vacio", departamento: "vacio" };
        const bloqueInfo = bloquesMap[estacionEnfermeria] || { piso: "vacio", bloque: "vacio" };

        return {
          gerencia: gerenciaDepto.gerencia,
          departamento: gerenciaDepto.departamento,
          area,
          servicio: columns[3],
          estacionEnfermeria,
          piso: bloqueInfo.piso,
          bloque: bloqueInfo.bloque,
          cama: columns[6],
          estadoCama: columns[7],
          tipocama: tipoCama,
          docPaciente: columns[9],
          num_actmedico: columns[13], // Columna 13 de estdispocama
          paciente: columns[10],
          sexo: columns[14].trim().toUpperCase(),
        };
      })
      .filter((row) => row !== null);

    console.log("Cantidad de datos filtrados:", filteredData.length);

    // Buscar el archivo de estancia al servicio
    const estanciaFile = files.find((file) =>
      file.includes("PacHospiUltServ")
    );
    if (!estanciaFile) throw new Error("No se encontró el archivo de estancia al servicio.");

    const estanciaFilePath = path.join(downloadPath, estanciaFile);
    console.log(`Procesando archivo de estancia al servicio: ${estanciaFile}`);

    // Leer y procesar el archivo de estancia al servicio
    const estanciaData = await fs.readFile(estanciaFilePath, "utf-8");
    const estanciaLines = estanciaData
      .split("\n")
      .filter((line) => line.trim() !== "");
    console.log("Cantidad de líneas en estancia al servicio:", estanciaLines.length);

    const estanciaMap = estanciaLines.reduce((map, line) => {
      const columns = line.split("|");
      if (columns.length >= 32) { // Verificar que haya suficientes columnas
        const numActMedico = columns[27].trim(); // Columna 28 de estancia al servicio
        const estanciaServicio = columns[31] ? columns[31].trim() : "No especificado"; // Columna 32 de estancia al servicio
        const estanciaHosp = columns[29] ? columns[29].trim() : "No especificado"; // Columna 30 de estancia al servicio
        map[numActMedico] = { estanciaServicio, estanciaHosp };
      } else {
        console.log("Línea descartada por longitud insuficiente en estancia al servicio:", columns);
      }
      return map;
    }, {});

    console.log("Mapa de Estancia al Servicio:", estanciaMap);

    // Insertar datos de estancia al servicio en los datos filtrados
    const updatedData = filteredData.map((row) => {
      const estanciaData = estanciaMap[row.num_actmedico] || { estanciaServicio: "No especificado", estanciaHosp: "No especificado" };
      return {
        ...row,
        estanciaServicio: estanciaData.estanciaServicio,
        estanciaHosp: estanciaData.estanciaHosp,
      };
    });

    console.log("Cantidad de datos actualizados:", updatedData.length);
    await fs.writeFile(outputPath, JSON.stringify(updatedData, null, 2));
    console.log("Datos guardados en JSON:", outputPath);

    // Guardar los datos de estancia al servicio en un archivo separado
    const estanciaProcessedData = estanciaLines.map((line) => {
      const columns = line.split("|");
      if (columns.length >= 32) {
        return {
          num_actmedico: columns[27].trim(), // Columna 28 de estancia al servicio
          estanciaServicio: columns[31] ? columns[31].trim() : "No especificado", // Columna 32 de estancia al servicio
          estanciaHosp: columns[29] ? columns[29].trim() : "No especificado", // Columna 30 de estancia al servicio
        };
      }
      return null;
    }).filter((row) => row !== null);

    await fs.writeFile(estanciaOutputPath, JSON.stringify(estanciaProcessedData, null, 2));
    console.log("Datos de estancia al servicio guardados en JSON:", estanciaOutputPath);

    // Insertar los datos en la API de datos-filtrados
    await axios.post("http://10.0.61.75:3000/api/insertar-datos", updatedData);
    console.log("Datos insertados en la API de datos-filtrados correctamente.");
  } catch (error) {
    console.error("Error al procesar los datos:", error);
  }
}

module.exports = processDownloadedFile;
