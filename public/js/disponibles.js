document.addEventListener("DOMContentLoaded", async function () {
  // Elementos del DOM
  const disponiblesTableBody = document.querySelector(
    "#disponibles-table tbody"
  );
  const totalCamasElement = document.getElementById("total-camas");
  const totalDisponiblesElement = document.getElementById("total-disponibles");
  const lastUpdateElement = document.getElementById("last-update");

  async function fetchData() {
    const response = await fetch("http://10.0.61.75:3000/api/datos-filtrados");
    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }
    return await response.json();
  }

  async function renderTable(data) {
    // Filtra las camas disponibles
    const camasDisponibles = data.filter(
      (cama) => cama.estadoCama === "DISPONIBLE"
    );

    // Ordena las camas disponibles por piso de mayor a menor
    camasDisponibles.sort((a, b) => b.piso - a.piso);

    // Actualiza las estadísticas
    totalCamasElement.textContent = data.length;
    totalDisponiblesElement.textContent = camasDisponibles.length;

    // Actualiza la fecha y hora de la última actualización
    const lastUpdate = new Date();
    lastUpdateElement.textContent = `${lastUpdate.toLocaleDateString()} | ${lastUpdate.toLocaleTimeString()}`;

    // Limpia el contenido previo de la tabla
    disponiblesTableBody.innerHTML = "";

    // Si no hay camas disponibles, muestra un mensaje
    if (camasDisponibles.length === 0) {
      const noDataRow = document.createElement("tr");
      noDataRow.innerHTML = `<td colspan="5">No hay camas disponibles</td>`;
      disponiblesTableBody.appendChild(noDataRow);
      return;
    }

    // Añade las filas a la tabla
    camasDisponibles.forEach((cama) => {
      const row = document.createElement("tr");

      // Piso
      const pisoCell = document.createElement("td");
      pisoCell.textContent = cama.piso || "No disponible";
      row.appendChild(pisoCell);

      // Estación de enfermería
      const estacionEnfermeriaCell = document.createElement("td");
      estacionEnfermeriaCell.textContent =
        cama.estacionEnfermeria || "No disponible";
      row.appendChild(estacionEnfermeriaCell);

      // Número de cama
      const camaCell = document.createElement("td");
      camaCell.textContent = cama.cama || "No disponible";
      row.appendChild(camaCell);

      // Área
      const areaCell = document.createElement("td");
      areaCell.textContent = cama.area || "No disponible";
      row.appendChild(areaCell);

      // Servicio
      const servicioCell = document.createElement("td");
      servicioCell.textContent = cama.servicio || "No disponible";
      row.appendChild(servicioCell);

      disponiblesTableBody.appendChild(row);
    });
  }

  async function applyFilter(filterFunction, filterKey) {
    try {
      const data = await fetchData();
      const filteredData = filterFunction(data);
      renderTable(filteredData);
      highlightButton(filterKey);
    } catch (error) {
      console.error("Error al aplicar el filtro:", error);
      renderError("Error al cargar los datos filtrados.");
    }
  }

  function highlightButton(filterKey) {
    const buttons = {
      adulto: document.getElementById("filter1"),
      pediatria: document.getElementById("filter2"),
      obstetricia: document.getElementById("filter3"),
      saludMental: document.getElementById("filter4"),
    };

    for (let key in buttons) {
      if (buttons[key]) {
        buttons[key].style.backgroundColor = key === filterKey ? "#4faef7" : "";
      }
    }
  }

  function filterAdulto(data) {
    return data.filter((cama) => {
      const departamento = cama.departamento
        ? cama.departamento.toUpperCase()
        : "";
      const estacionEnfermeria = cama.estacionEnfermeria
        ? cama.estacionEnfermeria.toUpperCase()
        : "";
      return (
        !departamento.includes("PEDIATRIA") &&
        !departamento.includes("OBSTETRICIA") &&
        !estacionEnfermeria.includes("PEDIATRICA") &&

        cama.bloque !== "SM" &&
        cama.estadoCama === "DISPONIBLE"&&
      estacionEnfermeria !== "HEMATO.PEDIAT. 3G" &&
      estacionEnfermeria !== "ONCOLOGIA PEDIAT. 3G"
      );
    });
  }

 function filterPediatria(data) {
  return data.filter((cama) => {
    const departamento = cama.departamento
      ? cama.departamento.toUpperCase()
      : "";
    const estacionEnfermeria = cama.estacionEnfermeria
      ? cama.estacionEnfermeria.toUpperCase()
      : "";
    return (
      (
        departamento.includes("PEDIATRIA") ||
        estacionEnfermeria.includes("PEDIATRICA") ||
        estacionEnfermeria === "HEMATO.PEDIAT. 3G" ||
        estacionEnfermeria === "ONCOLOGIA PEDIAT. 3G"
      ) &&
      cama.estadoCama === "DISPONIBLE"
    );
  });
}

  function filterObstetricia(data) {
    return data.filter(
      (cama) => cama.piso === 5 && cama.estadoCama === "DISPONIBLE"
    );
  }

  function filterSaludMental(data) {
    return data.filter(
      (cama) => cama.bloque === "SM" && cama.estadoCama === "DISPONIBLE"
    );
  }

  async function aplicarFiltroAdulto() {
    await applyFilter(filterAdulto, "adulto");
  }

  async function aplicarFiltroPediatria() {
    await applyFilter(filterPediatria, "pediatria");
  }

  async function aplicarFiltroObstetricia() {
    await applyFilter(filterObstetricia, "obstetricia");
  }

  async function aplicarFiltroSaludMental() {
    await applyFilter(filterSaludMental, "saludMental");
  }

  async function reiniciarFiltros() {
    try {
      const data = await fetchData();
      renderTable(data);
      desactivarOtrosFiltros();
    } catch (error) {
      console.error("Error al reiniciar los filtros:", error);
    }
  }

  try {
    const data = await fetchData();
    renderTable(data);
  } catch (error) {
    console.error("Error al cargar los datos de camas disponibles:", error);

    // Muestra un mensaje de error en la tabla
    const errorRow = document.createElement("tr");
    errorRow.innerHTML = `<td colspan="4">Error al cargar los datos</td>`;
    disponiblesTableBody.appendChild(errorRow);
  }

  const filterButtons = {
    adulto: document.getElementById("filter1"),
    pediatria: document.getElementById("filter2"),
    obstetricia: document.getElementById("filter3"),
    saludMental: document.getElementById("filter4"),
  };

  // Verificar que los botones existan
  if (
    filterButtons.adulto &&
    filterButtons.pediatria &&
    filterButtons.obstetricia &&
    filterButtons.saludMental
  ) {
    // Configurar event listeners para los botones
    filterButtons.adulto.addEventListener("click", () => {
      desactivarOtrosFiltros("adulto");
      aplicarFiltroAdulto();
    });

    filterButtons.pediatria.addEventListener("click", () => {
      desactivarOtrosFiltros("pediatria");
      aplicarFiltroPediatria();
    });

    filterButtons.obstetricia.addEventListener("click", () => {
      desactivarOtrosFiltros("obstetricia");
      aplicarFiltroObstetricia();
    });

    filterButtons.saludMental.addEventListener("click", () => {
      desactivarOtrosFiltros("saludMental");
      aplicarFiltroSaludMental();
    });
  }

  // Event listener for "Reiniciar Filtros" button
  const clearFiltersButton = document.getElementById("clear-filters");
  if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", reiniciarFiltros);
  }
});

function desactivarOtrosFiltros(exclude = null) {
  const buttons = {
    adulto: document.getElementById("filter1"),
    pediatria: document.getElementById("filter2"),
    obstetricia: document.getElementById("filter3"),
    saludMental: document.getElementById("filter4"),
  };

  for (let key in buttons) {
    if (key !== exclude && buttons[key]) {
      buttons[key].style.backgroundColor = "";
    }
  }
}
