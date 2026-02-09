// Inicializar filtros y asignar eventos
function inicializarFiltros() {
  console.log("Inicializando filtros...");

  // Botón de Salud Mental
  const saludMentalButton = document.getElementById("filter4");

  if (saludMentalButton) {
    saludMentalButton.addEventListener("click", function () {
      aplicarFiltroSaludMental();
    });
  } else {
    console.warn("Botón de filtro de Salud Mental no encontrado.");
  }
}

// Función para alternar el filtro de Salud Mental
function aplicarFiltroSaludMental() {
  // Alternar el estado del filtro
  filtroSaludMentalActivo = !filtroSaludMentalActivo;

  console.log("Estado del filtro Salud Mental:", filtroSaludMentalActivo);

  // Cambiar el color del botón de Salud Mental según el estado del filtro
  const saludMentalButton = document.getElementById("filter4");
  if (filtroSaludMentalActivo) {
    saludMentalButton.style.backgroundColor = "#4faef7"; // Fondo azul claro
    saludMentalButton.style.color = "#fff"; // Texto blanco
  } else {
    saludMentalButton.style.backgroundColor = ""; // Fondo original
    saludMentalButton.style.color = ""; // Texto original
  }

  // Determinar los datos a mostrar según el estado del filtro
  const bloques = ["a", "b", "c"];
  bloques.forEach((bloque) => {
    const dataFiltrada = filtroSaludMentalActivo
      ? globalData.filter(
          (row) =>
            row.bloque === bloque.toUpperCase() &&
            row.departamento?.toUpperCase() === "SALUD MENTAL" // Validar existencia de departamento
        )
      : globalData.filter((row) => row.bloque === bloque.toUpperCase());

    // Renderizar la tabla con los datos filtrados o completos
    renderTablaDistribucion(bloque, dataFiltrada);
  });

  // Cuando el filtro se desactiva, restaurar las tablas originales
  if (!filtroSaludMentalActivo) {
    console.log("Restaurando datos originales en las tablas.");
    bloques.forEach((bloque) => {
      const dataOriginal = globalData.filter(
        (row) => row.bloque === bloque.toUpperCase()
      );
      renderTablaDistribucion(bloque, dataOriginal);
    });
  }
}

function renderTablaDistribucion(bloque, data) {
  const tableBody = document.querySelector(
    bloque === "a"
      ? "#distribucion-camas-table tbody" // Para el bloque A
      : `#distribucion-camas-table-${bloque} tbody` // Para los bloques B y C
  );

  if (!tableBody) {
    console.warn(`Tabla no encontrada para el bloque ${bloque.toUpperCase()}`);
    return;
  }

  // Vaciar el contenido actual de la tabla
  tableBody.innerHTML = "";

  // Variables para calcular totales
  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  // Iterar sobre los datos y agregar filas a la tabla
  data.forEach((row) => {
    // Asegurarnos de que las propiedades existan y tengan valores válidos
    const piso = row.piso || "N/A";
    const estacionEnfermeria = row.estacionEnfermeria || "N/A";
    const camas = row.totalCamas || 0;
    const ocupadas = row.ocupadas || 0;
    const disponibles = row.disponibles || 0;

    // Acumular totales
    totalCamas += camas;
    totalOcupadas += ocupadas;
    totalDisponibles += disponibles;

    // Crear fila de la tabla
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${piso}</td>
      <td>${estacionEnfermeria}</td>
      <td>${camas}</td>
      <td>${ocupadas}</td>
      <td>${disponibles}</td>
      <td>
        <button class="detalle-button">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);
  });

  // Actualizar totales en el pie de la tabla
  document.getElementById(
    bloque === "a" ? "footer-total-camas" : `footer-total-camas-${bloque}`
  ).textContent = totalCamas;

  document.getElementById(
    bloque === "a" ? "footer-total-ocupadas" : `footer-total-ocupadas-${bloque}`
  ).textContent = totalOcupadas;

  document.getElementById(
    bloque === "a"
      ? "footer-total-disponibles"
      : `footer-total-disponibles-${bloque}`
  ).textContent = totalDisponibles;
}
