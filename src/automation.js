const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: "./data.env" });

// Usa el plugin stealth para evitar bloqueos de detección de automatización
puppeteer.use(StealthPlugin());

// Ruta de descarga especificada
const downloadPath = "Z:\\JEFATURA\\11. Kevin\\SISTEMAS\\SISTEMA_CAMAS\\txt";

async function fetchData() {
  console.log("Iniciando fetchData...");

  try {
    // Crea el directorio de descarga si no existe
    if (!fs.existsSync(downloadPath)) {
      fs.mkdirSync(downloadPath, { recursive: true });
    }

    const browser = await puppeteer.launch({
      headless: true, // Use the new headless mode
      defaultViewport: null,
      args: [
        "--start-maximized",
        "--ignore-certificate-errors",
        "--disable-web-security",
        "--allow-running-insecure-content",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-features=IsolateOrigins,site-per-process",
        "--disable-site-isolation-trials"
      ], // Ignore SSL errors and allow insecure content
      executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" // Specify the path to Microsoft Edge
    });

    const page = await browser.newPage();

    // Configuración para establecer el directorio de descargas
    const client = await page.target().createCDPSession();
    await client.send("Page.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: path.resolve('./txt')
      });

    console.log("URL:", process.env.URL);
    console.log("USER:", process.env.USER);
    console.log("PASSWORD:", process.env.PASSWORD);

    // Accede a la URL principal
    await page.goto(process.env.URL, { waitUntil: "networkidle2" });

    // Espera de 5 segundos para asegurar la carga completa de la página
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Accede al primer frame llamado "cuerpo" para ingresar usuario y contraseña
    const outerFrame = await page.frames().find((f) => f.name() === "cuerpo");
    if (!outerFrame) {
      throw new Error(
        "No se encontró el frame externo 'cuerpo'. Verifica el nombre del frame."
      );
    }
    console.log("Frame externo 'cuerpo' encontrado");

    // Interactúa con los campos de usuario y contraseña en el primer frame
    await outerFrame.waitForSelector('input[name="USER"]', { timeout: 60000 });
    await outerFrame.type('input[name="USER"]', process.env.USER);
    await outerFrame.waitForSelector('input[name="PASS"]', { timeout: 60000 });
    await outerFrame.type('input[name="PASS"]', process.env.PASSWORD);

    // Clic en el botón de ingresar
    await outerFrame.waitForSelector('input[value="Ingresar"]', {
      timeout: 60000,
    });
    await outerFrame.click('input[value="Ingresar"]');

    // Espera de 5 segundos para cargar la pantalla con la lista desplegable
    await new Promise((resolve) => setTimeout(resolve, 5000));
    console.log("Inicio de sesión exitoso");

    // Accede al frame interno después de iniciar sesión
    const innerFrame = await page
      .frames()
      .find((f) => f.name() === "cuerpo" && f.url().includes("indexCas1.jsp"));
    if (!innerFrame) {
      throw new Error(
        "No se encontró el frame interno para la selección de centro."
      );
    }
    console.log("Frame interno con la lista desplegable encontrado");

    // Seleccionar la opción "001" en la lista desplegable dentro del frame interno
    await innerFrame.waitForSelector('select[name="centroAsistencial"]', {
      timeout: 60000,
    });
    await innerFrame.select('select[name="centroAsistencial"]', "001");
    console.log("Opción '001' seleccionada en la lista desplegable");

    // Clic en el botón "Submit" después de seleccionar el centro
    await innerFrame.waitForSelector('input[name="Submit"]', {
      timeout: 60000,
    });
    await innerFrame.click('input[name="Submit"]');
    console.log("Botón Submit clicado después de seleccionar Rebagliati");

    // Espera adicional para cargar la página después de seleccionar el centro
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Redirecciona a la URL final de estado de disponibilidad de camas
    const targetUrlCamas =
      "http://appsgasistexpl.essalud.gob.pe/explotaDatos/servlet/CtrlControl?opt=hospitalCama";
    await page.goto(targetUrlCamas, { waitUntil: "networkidle2", timeout: 60000 });
    console.log("Navegación a ESTADO DE DISPONIBILIDAD DE CAMAS exitosa");

    // Espera y selecciona el formato de archivo "xls" en el desplegable "formatoArchivo"
    await page.waitForSelector('select[name="formatoArchivo"]', {
      timeout: 60000,
    });
    await page.select('select[name="formatoArchivo"]', "xls");
    console.log("Formato de archivo 'xls' seleccionado");

    // Clic en el botón "Imprimir" para iniciar la descarga
    await page.waitForSelector('input[name="Submit"]', { timeout: 60000 });
    await page.click('input[name="Submit"]');
    console.log("Botón Imprimir clicado para iniciar la descarga");

    // Espera unos segundos para que la descarga comience
    await new Promise((resolve) => setTimeout(resolve, 10000));

    // Redirecciona a la URL final de estancia al servicio
    const targetUrlEstancia =
      "http://appsgasistexpl.essalud.gob.pe/explotaDatos/servlet/CtrlControl?opt=hospUltMovServ";
    await page.goto(targetUrlEstancia, { waitUntil: "networkidle2", timeout: 60000 });
    console.log("Navegación a ESTANCIA AL SERVICIO exitosa");

    // Clic en el botón "Submit" para iniciar la descarga
    await page.waitForSelector('input[name="Submit"]', { timeout: 60000 });
    await page.click('input[name="Submit"]');
    console.log("Botón Submit clicado para iniciar la descarga de estancia al servicio");

    // Espera unos segundos para que la descarga comience
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Cierra el navegador al finalizar el proceso
    await browser.close();
  } catch (error) {
    console.error("Error al extraer los datos:", error);
  }
}

module.exports = fetchData;
