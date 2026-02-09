// Variables globales
let activeFilters = {
  adulto: false,
  pediatria: false,
  obstetricia: false,
};
let modal = document.getElementById("detalle-disponibles-modal");
let closeModal = document.getElementById("close-modal");
let previousOcupadas = 0;
let previousDisponibles = 0;

// Esperar a que el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", function () {
  // Inicializar los botones de filtro
  const filterSelector = document.getElementById("filter-selector");
  const selectedFilterDisplay = document.getElementById("selected-filter");

  // Listener para el selector de filtros
  filterSelector.addEventListener("change", function () {
    const selectedFilter =
      filterSelector.options[filterSelector.selectedIndex].text;

    if (this.value) {
      selectedFilterDisplay.textContent = selectedFilter; // Muestra el texto del filtro seleccionado
    } else {
      selectedFilterDisplay.textContent = "Ninguno"; // Si no hay selección, muestra "Ninguno"
    }
  });

  // Configurar el event listener para el selector de filtros
  filterSelector.addEventListener("change", function () {
    const selectedFilter = this.value;

    // Desactivar todos los filtros
    desactivarOtrosFiltros();

    // Mostrar filtro seleccionado en la interfaz
    const selectedFilterDisplay = document.getElementById("selected-filter");
    selectedFilterDisplay.textContent =
      selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1) ||
      "Ninguno";

    // Aplicar el filtro correspondiente
    switch (selectedFilter) {
      case "adulto":
        activeFilters.adulto = true;
        aplicarFiltroAdulto();
        break;
      case "pediatria":
        activeFilters.pediatria = true;
        aplicarFiltroPediatria();
        break;
      case "obstetricia":
        activeFilters.obstetricia = true;
        aplicarFiltroObstetricia();
        break;
      default:
        // Restaurar datos originales si no hay filtros seleccionados
        restaurarDatosOriginales();
        break;
    }
  });

  // Agregar listener para el botón "Eliminar Filtros"
  const clearFiltersButton = document.getElementById("clear-filters");
  clearFiltersButton.addEventListener("click", function () {
    restaurarDatosOriginales(); // Restaurar a la vista original
    filterSelector.value = ""; // Resetear el selector
    document.getElementById("selected-filter").textContent = "Ninguno"; // Resetear el filtro mostrado
    mostrarBloque("todos"); // Mostrar la tabla de "Todos"
  });

  // Mostrar Bloque A por defecto
  mostrarBloque("Todos");

  // Redireccionar al Bloque G si hay un botón para ello
  const blockG = document.getElementById("block-g");
  if (blockG) {
    blockG.addEventListener("click", function () {
      mostrarBloque("G");
    });
  }

  // Iniciar actualización de datos
  fetchData();
  setInterval(fetchData, 60000); // Actualizar datos cada 60 segundos
});

document.addEventListener("DOMContentLoaded", function () {
  const filterSelector = document.getElementById("filter-selector");
  const modal = document.getElementById("filter-modal");
  const closeModal = document.getElementById("close-filter-modal");
  const modalImage = document.getElementById("modal-image");
  const modalTitle = document.getElementById("modal-title");
  const modalMessage = document.getElementById("modal-message");

  // Datos dinámicos para los filtros
  const filterData = {
    adulto: {
      image: "/img/adulto.png",
      title: "Filtro de Adulto",
      message: "Has seleccionado el filtro de Adulto.",
    },
    pediatria: {
      image: "/img/pediatria.png",
      title: "Filtro de Pediatría",
      message: "Has seleccionado el filtro de Pediatría.",
    },
    obstetricia: {
      image: "/img/obstetricia.png",
      title: "Filtro de Obstetricia",
      message: "Has seleccionado el filtro de Obstetricia.",
    },
  };

  // Abrir el modal con el contenido correspondiente
  document
    .getElementById("filter-selector")
    .addEventListener("change", function () {
      const selectedFilter = this.value;

      // Muestra el modal dependiendo del filtro seleccionado
      if (selectedFilter === "adulto" || selectedFilter === "obstetricia") {
        mostrarModal(); // Llama a la función para mostrar el modal
      }
    });
  // Cerrar el modal
  closeModal.addEventListener("click", function () {
    modal.style.display = "none"; // Ocultar el modal
  });

  // Cerrar el modal al hacer clic fuera de él
  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });
});

const filterData = {
  adulto: {
    image: "/img/check.gif",
    message: "FILTRO ADULTO ACTIVADO",
  },
  obstetricia: {
    image: "/img/check.gif",
    message: "FILTRO OBSTETRICIA ACTIVADO",
  },
  pediatria: {
    image: "/img/check.gif",
    message: "FILTRO PEDIATRIA ACTIVADO",
  },
};

function configurarModal(filtro) {
  const modalImage = document.getElementById("modal-image");
  const modalTitle = document.getElementById("modal-title");
  const modalMessage = document.getElementById("modal-message");

  const data = filterData[filtro];

  if (data) {
    modalImage.src = data.image;
    modalTitle.textContent = data.title;
    modalMessage.textContent = data.message;
    mostrarModal();
  }
}

document
  .getElementById("filter-selector")
  .addEventListener("change", function () {
    configurarModal(this.value);
  });

// Mostrar el modal
function mostrarModal() {
  const modal = document.getElementById("filter-modal");
  modal.style.display = "block"; // Muestra el modal
}

// Ocultar el modal
document.getElementById("close-filter-modal").addEventListener("click", () => {
  const modal = document.getElementById("filter-modal");
  modal.style.display = "none"; // Oculta el modal
});
document
  .getElementById("close-filter-modal")
  .addEventListener("click", function () {
    const modal = document.getElementById("filter-modal");
    modal.style.display = "none";
  });

// Definición de funciones antes de su uso
function mostrarBloque(bloque) {
  desactivarOtrosFiltros();

  // Actualizar el selector para que coincida con el bloque mostrado
  const bloqueSelector = document.getElementById("bloque-selector");
  if (bloqueSelector) {
    bloqueSelector.value = bloque.toLowerCase();
  }

  // Ocultar todos los bloques
  document.querySelectorAll(".bloque").forEach((bloqueDiv) => {
    bloqueDiv.style.display = "none";
  });

  // Mostrar el bloque seleccionado
  if (bloque.toLowerCase() === "todos") {
    document.getElementById("bloque-todos").style.display = "block";
    actualizarDistribucionCamasTodos();
  } else {
    document.getElementById(`bloque-${bloque.toLowerCase()}`).style.display =
      "block";
  }
}

// Resto de tu código...

// Esperar a que el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", function () {
  // Inicializar los botones de filtro
  const filterButtons = {
    adulto: document.getElementById("filter-adulto"),
    pediatria: document.getElementById("filter2"),
    obstetricia: document.getElementById("filter3"),
  };

  // Verificar que los botones existan
  if (
    filterButtons.adulto &&
    filterButtons.pediatria &&
    filterButtons.obstetricia
  ) {
    // Configurar event listeners para los botones
    filterButtons.adulto.addEventListener("click", () => {
      desactivarOtrosFiltros("adulto");
      activeFilters.adulto = true;
      filterButtons.adulto.style.backgroundColor = "#4faef7";
      aplicarFiltroAdulto();
    });

    filterButtons.pediatria.addEventListener("click", () => {
      desactivarOtrosFiltros("pediatria");
      activeFilters.pediatria = true;
      filterButtons.pediatria.style.backgroundColor = "#4faef7";
      aplicarFiltroPediatria();
    });

    filterButtons.obstetricia.addEventListener("click", () => {
      desactivarOtrosFiltros("obstetricia");
      activeFilters.obstetricia = true;
      filterButtons.obstetricia.style.backgroundColor = "#4faef7";
      aplicarFiltroObstetricia();
    });
  }

  // Mostrar Bloque A por defecto
  mostrarBloque("todos");

  // Inicializar otros componentes
  initializeComponents();

  // Iniciar actualización de datos
  fetchData();
  setInterval(fetchData, 60000);
});

const filterButtons = {
  adulto: document.getElementById("filter-adulto"),
  pediatria: document.getElementById("filter2"),
  obstetricia: document.getElementById("filter3"),
};

function initializeComponents() {
  // Event listener para selector de bloques
  const bloqueSelector = document.getElementById("bloque-selector");
  if (bloqueSelector) {
    bloqueSelector.addEventListener("change", function () {
      mostrarBloque(this.value);
    });
  }

  // Event listener para Bloque G
  const blockG = document.getElementById("block-g");
  if (blockG) {
    blockG.addEventListener("click", function () {
      mostrarBloque("G");
    });
  }

  // Inicializar otros event listeners...
}

// Función para desactivar filtros
function desactivarOtrosFiltros(exclude = null) {
  const buttons = {
    adulto: document.getElementById("filter-adulto"),
    pediatria: document.getElementById("filter2"),
    obstetricia: document.getElementById("filter3"),
  };

  for (let key in activeFilters) {
    if (key !== exclude && buttons[key]) {
      activeFilters[key] = false;
      buttons[key].style.backgroundColor = "";
    }
  }
}

//INICIO DE FILTRO DE ADULTO

document.addEventListener("DOMContentLoaded", () => {
  const adultoButton = document.getElementById("filter-adulto");
  let activeAdultoFilter = false;

  adultoButton.addEventListener("click", () => {
    if (activeAdultoFilter) {
      // Desactivar filtro
      activeAdultoFilter = false;
      adultoButton.style.backgroundColor = ""; // Resetear color del botón
      restaurarDatosOriginales(); // Volver a los datos originales
    } else {
      // Activar filtro
      activeAdultoFilter = true;
      adultoButton.style.backgroundColor = "#4faef7"; // Cambiar color del botón
      aplicarFiltroAdulto(); // Aplicar el filtro de Adulto
    }
  });
});

function restaurarDatosOriginales() {
  actualizarDistribucionCamasBloqueA(); // Cargar datos originales del bloque A
  actualizarDistribucionCamasBloqueB(); // Cargar datos originales del bloque B
  actualizarDistribucionCamasBloqueC(); // Cargar datos originales del bloque C
  actualizarDistribucionCamasBloqueSM(); // Cargar datos originales del bloque SM, si aplica
  actualizarDistribucionCamasBloqueG(); // Cargar datos originales del bloque G
  actualizarDistribucionCamasTodos(); // Cargar datos originales de todos los bloques
}

async function aplicarFiltroAdulto() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos para adultos excluyendo pediatría, obstetricia y SM
    const datosAdultos = data.filter((cama) => {
      const departamento = cama.departamento
        ? cama.departamento.toUpperCase()
        : "";
      const servicio = cama.servicio ? cama.servicio.toUpperCase() : "";
      const estacionEnfermeria = cama.estacionEnfermeria
        ? cama.estacionEnfermeria.toUpperCase()
        : "";

      // Excluir criterios de pediatría, obstetricia y SM
      const esPediatria =
        departamento.includes("PEDIATRIA") ||
        servicio.includes("PEDIATRICA") ||
        estacionEnfermeria.includes("PEDIATRICA")||
        estacionEnfermeria === "HEMATO.PEDIAT. 3G" ||
        estacionEnfermeria === "ONCOLOGIA PEDIAT. 3G";
      const esObstetricia = cama.piso === 5;
      const esBloqueSM = cama.bloque === "SM";

      return !esPediatria && !esObstetricia && !esBloqueSM;
    });

    // Filtrar y renderizar datos para cada bloque
    filtrarDatosPorBloque(datosAdultos, "A");
    filtrarDatosPorBloque(datosAdultos, "B");
    filtrarDatosPorBloque(datosAdultos, "C");
    filtrarDatosPorBloque(datosAdultos, "G"); // Agregar lógica del Bloque G
    filtrarDatosPorBloque(datosAdultos, "Todos"); // Agregar lógica del Bloque Todos

    // Renderizar un bloque vacío para SM
    renderizarTablaBloqueSM([]);
  } catch (error) {
    console.error("Error al aplicar el filtro de Adulto:", error);
  }
}

function filtrarDatosPorBloque(datos, bloque) {
  const datosBloque = datos.filter(
    (cama) => cama.bloque === bloque || bloque === "Todos"
  );

  const distribucion = agruparPorEstacion(datosBloque);

  // Ordenar por piso de mayor a menor
  const sortedDistribucion = Object.values(distribucion).sort((a, b) => {
    if (b.piso !== a.piso) {
      return b.piso - a.piso;
    }
    return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
  });

  switch (bloque) {
    case "A":
      renderizarTablaBloqueA(sortedDistribucion);
      break;
    case "B":
      renderizarTablaBloqueB(sortedDistribucion);
      break;
    case "C":
      renderizarTablaBloqueC(sortedDistribucion);
      break;
    case "SM":
      renderizarTablaBloqueSM(sortedDistribucion);
      break;
    case "G": // Agregar este caso para el Bloque G
      renderizarTablaBloqueG(sortedDistribucion);
      break;
    case "Todos":
      renderizarTablaTodos(sortedDistribucion);
      break;
    default:
      console.error(`Bloque desconocido: ${bloque}`);
  }
}

function agruparPorEstacion(data) {
  return data.reduce((agrupados, cama) => {
    const key = `${cama.piso}-${cama.estacionEnfermeria}`;
    if (!agrupados[key]) {
      agrupados[key] = {
        piso: cama.piso,
        estacionEnfermeria: cama.estacionEnfermeria || "NO ESPECIFICADO",
        departamento: cama.departamento || "NO ESPECIFICADO",
        totalCamas: 0,
        ocupadas: 0,
        disponibles: 0,
        camasDisponibles: [],
      };
    }

    agrupados[key].totalCamas += 1;

    if (cama.estadoCama === "OCUPADA") {
      agrupados[key].ocupadas += 1;
    } else if (cama.estadoCama === "DISPONIBLE") {
      agrupados[key].disponibles += 1;
      agrupados[key].camasDisponibles.push({
        cama: cama.cama,
        servicio: cama.servicio || "No especificado",
      });
    }

    return agrupados;
  }, {});
}

//FIN DE FILTRO DE ADULTO

//INICIO DE FILTRO PEDIATRIA

document.addEventListener("DOMContentLoaded", function () {
  const pediatriaButton = document.getElementById("filter2"); // Botón de Pediatría
  let activePediatriaFilter = false; // Estado del filtro de Pediatría

  pediatriaButton.addEventListener("click", function () {
    if (activePediatriaFilter) {
      // Si el filtro ya está activado, desactivarlo
      activePediatriaFilter = false;
      pediatriaButton.style.backgroundColor = ""; // Restablecer color del botón

      // Mostrar todos los bloques sin filtros
      actualizarDistribucionCamasBloqueA();
      actualizarDistribucionCamasBloqueB();
      actualizarDistribucionCamasBloqueC();
      actualizarDistribucionCamasBloqueSM();
      actualizarDistribucionCamasBloqueG();
    } else {
      // Activar el filtro
      activePediatriaFilter = true;
      pediatriaButton.style.backgroundColor = "#4faef7"; // Activar color del botón

      // Aplicar filtro para cada bloque
      aplicarFiltroPediatria("A");
      aplicarFiltroPediatria("B");
      aplicarFiltroPediatria("C");
      aplicarFiltroPediatria("SM");
    }
  });

  // Función para aplicar el filtro de pediatría en un bloque específico
  // Función para aplicar el filtro de pediatría con agrupación por estación
  async function aplicarFiltroPediatria(bloque) {
    try {
      const response = await fetch(
        "http://10.0.61.41:3000/api/datos-filtrados"
      );

      if (!response.ok) {
        throw new Error(`Error en la respuesta de la API: ${response.status}`);
      }

      const data = await response.json();

      // Filtrar las camas que cumplan con las condiciones de pediatría
      const filtroPediatria = data.filter((cama) => {
        const departamento = cama.departamento
          ? cama.departamento.toLowerCase()
          : "";
        const servicio = cama.servicio ? cama.servicio.toLowerCase() : "";
        const estacionEnfermeria = cama.estacionEnfermeria
          ? cama.estacionEnfermeria.toLowerCase()
          : "";

        return (
          cama.bloque === bloque &&
          (departamento.includes("pediatria clinica") ||
            departamento.includes("cirugia pediatrica"))||
        estacionEnfermeria === "HEMATO.PEDIAT. 3G" ||
        estacionEnfermeria === "ONCOLOGIA PEDIAT. 3G"
        );
      });

      // Agrupar los datos por estación de enfermería
      const agrupadosPorEstacion = agruparPorEstacion(filtroPediatria);

      // Renderizar los datos agrupados
      switch (bloque) {
        case "A":
          renderizarTablaBloqueA(Object.values(agrupadosPorEstacion));
          break;
        case "B":
          renderizarTablaBloqueB(Object.values(agrupadosPorEstacion));
          break;
        case "C":
          renderizarTablaBloqueC(Object.values(agrupadosPorEstacion));
          break;
        case "G": // Incluir lógica del Bloque G
          renderizarTablaBloqueG(Object.values(agrupadosPorEstacion));
          break;
        case "SM":
          renderizarTablaBloqueSM(Object.values(agrupadosPorEstacion));
          break;
        case "Todos":
          renderizarTablaTodos(Object.values(agrupadosPorEstacion));
          break;
        default:
          console.error(`Bloque desconocido: ${bloque}`);
      }
    } catch (error) {
      console.error(
        `Error al aplicar el filtro de Pediatría al Bloque ${bloque}:`,
        error
      );
    }
  }

  // Función de ejemplo para renderizar la tabla del Bloque A con agrupación
  function renderizarTablaBloqueA(data) {
    const tableBody = document
      .getElementById("distribucion-camas-table")
      .querySelector("tbody");
    tableBody.innerHTML = "";

    let totalCamas = 0;
    let totalOcupadas = 0;
    let totalDisponibles = 0;

    data.forEach((row, index) => {
      const tableRow = document.createElement("tr");
      tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
      tableBody.appendChild(tableRow);

      // Sumar totales
      totalCamas += row.totalCamas;
      totalOcupadas += row.ocupadas;
      totalDisponibles += row.disponibles;

      // Agregar evento al botón de detalles
      tableRow
        .querySelector(".detalle-button")
        .addEventListener("click", () => {
          mostrarDetalle(row.camasDisponibles || []);
        });
    });

    // Actualizar los totales en el pie de la tabla
    document.getElementById("footer-total-camas").textContent = totalCamas || 0;
    document.getElementById("footer-total-ocupadas").textContent =
      totalOcupadas || 0;
    document.getElementById("footer-total-disponibles").textContent =
      totalDisponibles || 0;
  }

  // Función de ejemplo para renderizar la tabla del Bloque A
  function renderizarTablaBloqueA(data) {
    const tableBody = document
      .getElementById("distribucion-camas-table")
      .querySelector("tbody");
    tableBody.innerHTML = "";

    let totalCamas = 0;
    let totalOcupadas = 0;
    let totalDisponibles = 0;

    data.forEach((row, index) => {
      const tableRow = document.createElement("tr");
      tableRow.innerHTML = `
        <td>${row.piso}</td>
        <td>${row.departamento || "NO ESPECIFICADO"}</td>
        <td>${row.estacionEnfermeria || "NO ESPECIFICADO"}</td>
        <td>${row.totalCamas || 0}</td>
        <td>${row.ocupadas || 0}</td>
        <td>${row.disponibles || 0}</td>
        <td>
          <button class="detalle-button" data-index="${index}">VER</button>
        </td>
      `;
      tableBody.appendChild(tableRow);

      // Sumar totales
      totalCamas += row.totalCamas || 0;
      totalOcupadas += row.ocupadas || 0;
      totalDisponibles += row.disponibles || 0;

      // Agregar evento al botón de detalles
      tableRow
        .querySelector(".detalle-button")
        .addEventListener("click", () => {
          mostrarDetalle(row.camasDisponibles || []);
        });
    });

    // Actualizar los totales en el pie de la tabla
    document.getElementById("footer-total-camas").textContent = totalCamas;
    document.getElementById("footer-total-ocupadas").textContent =
      totalOcupadas;
    document.getElementById("footer-total-disponibles").textContent =
      totalDisponibles;
  }
});

async function aplicarFiltroPediatria() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar las camas relacionadas con pediatría
    const filtroPediatria = data.filter((cama) => {
      const departamento = cama.departamento
        ? cama.departamento.toLowerCase()
        : "";
      return (
        departamento.includes("pediatria clinica") ||
        departamento.includes("cirugia pediatrica")
      );
    });

    // Filtrar y agrupar los datos por bloque
    filtrarDatosPorBloque(filtroPediatria, "A");
    filtrarDatosPorBloque(filtroPediatria, "B");
    filtrarDatosPorBloque(filtroPediatria, "C");
    filtrarDatosPorBloque(filtroPediatria, "SM");
    filtrarDatosPorBloque(filtroPediatria, "G");
    filtrarDatosPorBloque(filtroPediatria, "Todos"); // Agregar lógica del Bloque Todos
  } catch (error) {
    console.error("Error al aplicar el filtro de Pediatría:", error);
  }
}

//FIN DE FILTRO PEDIATRIA

//FILTRO OBSTETRICIA

document.addEventListener("DOMContentLoaded", function () {
  const obstetriciaButton = document.getElementById("filter3"); // Botón de Obstetricia
  let activeObstetriciaFilter = false; // Estado del filtro

  obstetriciaButton.addEventListener("click", function () {
    if (activeObstetriciaFilter) {
      activeObstetriciaFilter = false;
      obstetriciaButton.style.backgroundColor = ""; // Desactivar color del botón

      // Actualizar todos los bloques sin filtro
      actualizarDistribucionCamasBloqueA();
      actualizarDistribucionCamasBloqueB();
      actualizarDistribucionCamasBloqueC();
      actualizarDistribucionCamasBloqueSM();
      actualizarDistribucionCamasBloqueG();
    } else {
      activeObstetriciaFilter = true;
      obstetriciaButton.style.backgroundColor = "#4faef7"; // Activar color del botón

      // Aplicar filtro por piso 5
      actualizarDistribucionCamasBloqueAConFiltro("5");
      actualizarDistribucionCamasBloqueBConFiltro("5");
      actualizarDistribucionCamasBloqueCConFiltro("5");
      actualizarDistribucionCamasBloqueSMConFiltro("5");
      actualizarDistribucionCamasBloqueGConFiltro("5");
    }
  });
});

async function actualizarDistribucionCamasConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar solo camas del Piso 5 y Bloque A
    const bloqueAData = data.filter(
      (cama) => cama.bloque === "A" && cama.piso === parseInt(pisoFiltrado)
    );

    // (Resto de la lógica igual a las funciones de actualización de tablas)
  } catch (error) {
    console.error("Error al aplicar el filtro de Obstetricia:", error);
  }
}

function renderizarTablaBloqueA(
  distribucionA,
  totalCamasA,
  totalOcupadasA,
  totalDisponiblesA
) {
  const tableBodyA = document
    .getElementById("distribucion-camas-table")
    .querySelector("tbody");
  tableBodyA.innerHTML = "";

  distribucionA.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBodyA.appendChild(tableRow);

    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas").textContent = totalCamasA;
  document.getElementById("footer-total-ocupadas").textContent = totalOcupadasA;
  document.getElementById("footer-total-disponibles").textContent =
    totalDisponiblesA;
}

async function actualizarDistribucionCamasBloqueAConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar solo las camas del piso especificado para el Bloque A
    const bloqueAData = data.filter(
      (cama) => cama.bloque === "A" && cama.piso === parseInt(pisoFiltrado)
    );

    const distribucionA = {};
    let totalCamasA = 0;
    let totalOcupadasA = 0;
    let totalDisponiblesA = 0;

    bloqueAData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;
      if (!distribucionA[key]) {
        distribucionA[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionA[key].totalCamas += 1;
      totalCamasA += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionA[key].ocupadas += 1;
        totalOcupadasA += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionA[key].disponibles += 1;
        totalDisponiblesA += 1;
        distribucionA[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    const sortedDistribucionA = Object.values(distribucionA).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso;
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueA(
      sortedDistribucionA,
      totalCamasA,
      totalOcupadasA,
      totalDisponiblesA
    );
  } catch (error) {
    console.error("Error al aplicar el filtro al Bloque A:", error);
  }
}

async function actualizarDistribucionCamasBloqueA() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "A"
    const bloqueAData = data.filter((cama) => cama.bloque === "A");

    // Agrupar los datos por piso y estación
    const distribucionA = {};
    let totalCamasA = 0;
    let totalOcupadasA = 0;
    let totalDisponiblesA = 0;

    bloqueAData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;

      if (!distribucionA[key]) {
        distribucionA[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionA[key].totalCamas += 1;
      totalCamasA += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionA[key].ocupadas += 1;
        totalOcupadasA += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionA[key].disponibles += 1;
        totalDisponiblesA += 1;
        distribucionA[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    const sortedDistribucionA = Object.values(distribucionA).sort((a, b) => {
      if (b.piso !== a.piso) {
        return b.piso - a.piso;
      }
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueA(
      sortedDistribucionA,
      totalCamasA,
      totalOcupadasA,
      totalDisponiblesA
    );
  } catch (error) {
    console.error("Error al obtener y procesar los datos del Bloque A:", error);
  }
}

async function actualizarDistribucionCamasBloqueBConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar solo las camas del piso especificado para el Bloque B
    const bloqueBData = data.filter(
      (cama) => cama.bloque === "B" && cama.piso === parseInt(pisoFiltrado)
    );

    // Agrupar los datos por piso y estación
    const distribucionB = {};
    let totalCamasB = 0;
    let totalOcupadasB = 0;
    let totalDisponiblesB = 0;

    bloqueBData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;
      if (!distribucionB[key]) {
        distribucionB[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionB[key].totalCamas += 1;
      totalCamasB += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionB[key].ocupadas += 1;
        totalOcupadasB += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionB[key].disponibles += 1;
        totalDisponiblesB += 1;
        distribucionB[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    // Renderizar la tabla
    const sortedDistribucionB = Object.values(distribucionB).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso; // Ordenar por piso
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria); // Ordenar por estación
    });

    renderizarTablaBloqueB(
      sortedDistribucionB,
      totalCamasB,
      totalOcupadasB,
      totalDisponiblesB
    );
  } catch (error) {
    console.error("Error al aplicar el filtro al Bloque B:", error);
  }
}

async function actualizarDistribucionCamasBloqueCConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar solo las camas del piso especificado para el Bloque C
    const bloqueCData = data.filter(
      (cama) => cama.bloque === "C" && cama.piso === parseInt(pisoFiltrado)
    );

    const distribucionC = {};
    let totalCamasC = 0;
    let totalOcupadasC = 0;
    let totalDisponiblesC = 0;

    bloqueCData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;
      if (!distribucionC[key]) {
        distribucionC[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionC[key].totalCamas += 1;
      totalCamasC += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionC[key].ocupadas += 1;
        totalOcupadasC += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionC[key].disponibles += 1;
        totalDisponiblesC += 1;
        distribucionC[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    const sortedDistribucionC = Object.values(distribucionC).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso;
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueC(
      sortedDistribucionC,
      totalCamasC,
      totalOcupadasC,
      totalDisponiblesC
    );
  } catch (error) {
    console.error("Error al aplicar el filtro al Bloque C:", error);
  }
}

async function actualizarDistribucionCamasBloqueSMConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar solo las camas del piso especificado para el Bloque SM
    const bloqueSMData = data.filter(
      (cama) => cama.bloque === "SM" && cama.piso === parseInt(pisoFiltrado)
    );

    const distribucionSM = {};
    let totalCamasSM = 0;
    let totalOcupadasSM = 0;
    let totalDisponiblesSM = 0;

    bloqueSMData.forEach((cama) => {
      const key = cama.estacionEnfermeria;
      if (!distribucionSM[key]) {
        distribucionSM[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionSM[key].totalCamas += 1;
      totalCamasSM += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionSM[key].ocupadas += 1;
        totalOcupadasSM += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionSM[key].disponibles += 1;
        distribucionSM[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    const sortedDistribucionSM = Object.values(distribucionSM).sort((a, b) => {
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueSM(
      sortedDistribucionSM,
      totalCamasSM,
      totalOcupadasSM,
      totalDisponiblesSM
    );
  } catch (error) {
    console.error("Error al aplicar el filtro al Bloque SM:", error);
  }
}

//FIN DE FILTRO OBSTETRICIA

//FINAL FASE DE PRUEBA FILTROS BOTONES

// Redireccionar a ocupadas.html al hacer clic en la tarjeta de Camas Ocupadas
document
  .getElementById("camas-ocupadas")
  .addEventListener("click", function () {
    window.location.href = "ocupadas.html"; // Redirecciona a la página deseada
  });
// Redireccionar a disponibles.html al hacer clic en la tarjeta de Camas Disponibles
document
  .getElementById("camas-disponibles")
  .addEventListener("click", function () {
    window.location.href = "disponibles.html"; // Redirecciona a la página deseada
  });

// ACTUALIZAR DISTRIBUCION DE CAMAS BLOQUE A

async function actualizarDistribucionCamas() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "A"
    const bloqueAData = data.filter((cama) => cama.bloque === "A");

    // Agrupar los datos por piso y estación
    const distribucion = {};
    let totalCamas = 0;
    let totalOcupadas = 0;
    let totalDisponibles = 0;

    // Procesar los datos de distribución de camas
    bloqueAData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`; // Agrupado por piso y estación de enfermería

      // Inicializar el objeto de distribución si no existe
      if (!distribucion[key]) {
        distribucion[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria, // Estación de enfermería
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [], // Almacenará los detalles de las camas disponibles
        };
      }

      // Contar las camas en el total general y el bloque específico
      distribucion[key].totalCamas += 1;
      totalCamas += 1;

      // Clasificar las camas según su estado
      if (cama.estadoCama === "OCUPADA") {
        distribucion[key].ocupadas += 1;
        totalOcupadas += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucion[key].disponibles += 1;
        totalDisponibles += 1;

        // Agregar detalles de la cama disponible al arreglo correspondiente
        distribucion[key].camasDisponibles.push({
          cama: cama.cama, // Número de cama
          servicio: cama.servicio || "No especificado",
          sexo: cama.sexo
            ? cama.sexo === "F"
              ? "Femenino"
              : cama.sexo === "M"
              ? "Masculino"
              : "No especificado"
            : "No especificado", // Formateo del sexo
        });
      }
    });

    // Ordenar primero por piso (de mayor a menor) y luego por estación de enfermería
    const sortedDistribucion = Object.values(distribucion).sort((a, b) => {
      // Ordenar por piso de mayor a menor
      if (b.piso !== a.piso) {
        return b.piso - a.piso; // Cambiar el orden aquí para mayor a menor
      }
      // Si el piso es el mismo, ordenar por estación de enfermería (de menor a mayor)
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    // Renderizar la tabla
    const tableBody = document
      .getElementById("distribucion-camas-table")
      .querySelector("tbody");
    tableBody.innerHTML = "";

    // Usamos sortedDistribucion para asegurar que los datos estén ordenados
    sortedDistribucion.forEach((row, index) => {
      const tableRow = document.createElement("tr");

      tableRow.innerHTML = `
        <td>${row.piso}</td>
        <td>${row.departamento}</td>
        <td>${row.estacionEnfermeria}</td> <!-- Mostrar la estacionEnfermeria -->
        <td>${row.totalCamas}</td>
        <td>${row.ocupadas}</td>
        <td>${row.disponibles}</td>
        <td>
          <button class="detalle-button" data-index="${index}">VER</button>
        </td>
      `;
      tableBody.appendChild(tableRow);

      // Evento del botón para abrir el modal
      tableRow
        .querySelector(".detalle-button")
        .addEventListener("click", () => {
          mostrarDetalle(row.camasDisponibles);
        });
    });

    // Actualizar los totales en el pie de la tabla
    document.getElementById("footer-total-camas").textContent = totalCamas;
    document.getElementById("footer-total-ocupadas").textContent =
      totalOcupadas;
    document.getElementById("footer-total-disponibles").textContent =
      totalDisponibles;
  } catch (error) {
    console.error("Error al obtener y procesar los datos:", error);
  }
}

// Función para mostrar el detalle en el modal
function mostrarDetalle(camasDisponibles) {
  const modalTableBody = document
    .getElementById("detalle-disponibles-table")
    .querySelector("tbody");
  modalTableBody.innerHTML = "";

  console.log("Camas disponibles mostradas en el modal:", camasDisponibles);

  if (camasDisponibles.length > 0) {
    camasDisponibles.forEach((cama) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${cama.cama}</td>
        <td>${cama.servicio ? cama.servicio : "No especificado"}</td>
      `;
      modalTableBody.appendChild(row);
    });
  } else {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="2">No hay camas disponibles</td>`;
    modalTableBody.appendChild(row);
  }

  // Mostrar el modal
  modal.style.display = "block";
}

// Cerrar el modal
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

document.addEventListener("DOMContentLoaded", () => {
  actualizarDistribucionCamas();
});

function renderizarTablaBloqueA(data) {
  const tableBody = document
    .getElementById("distribucion-camas-table")
    .querySelector("tbody");
  tableBody.innerHTML = "";

  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento || "NO ESPECIFICADO"}</td>
      <td>${row.estacionEnfermeria || "NO ESPECIFICADO"}</td>
      <td>${row.totalCamas || 0}</td>
      <td>${row.ocupadas || 0}</td>
      <td>${row.disponibles || 0}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);

    totalCamas += row.totalCamas || 0;
    totalOcupadas += row.ocupadas || 0;
    totalDisponibles += row.disponibles || 0;

    // Agregar evento para detalles
    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas").textContent = totalCamas;
  document.getElementById("footer-total-ocupadas").textContent = totalOcupadas;
  document.getElementById("footer-total-disponibles").textContent = totalDisponibles;
}

// FINALIZA DISTRIBUCION DE CAMAS BLOQUE A

// INICIA DISTRIBUCION DE CAMAS BLOQUE B

async function actualizarDistribucionCamasBloqueB() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "B"
    const bloqueBData = data.filter((cama) => cama.bloque === "B");

    // Agrupar los datos por piso y estación
    const distribucionB = {};
    let totalCamasB = 0;
    let totalOcupadasB = 0;
    let totalDisponiblesB = 0;

    bloqueBData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;

      if (!distribucionB[key]) {
        distribucionB[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionB[key].totalCamas += 1;
      totalCamasB += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionB[key].ocupadas += 1;
        totalOcupadasB += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionB[key].disponibles += 1;
        totalDisponiblesB += 1;
        distribucionB[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
          sexo:
            cama.sexo === "F"
              ? "Femenino"
              : cama.sexo === "M"
              ? "Masculino"
              : "No especificado",
        });
      }
    });

    const sortedDistribucionB = Object.values(distribucionB).sort((a, b) => {
      if (b.piso !== a.piso) {
        return b.piso - a.piso; // Ordenar por piso de mayor a menor
      }
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueB(
      sortedDistribucionB,
      totalCamasB,
      totalOcupadasB,
      totalDisponiblesB
    );
  } catch (error) {
    console.error("Error al obtener y procesar los datos del Bloque B:", error);
  }
}

function renderizarTablaBloqueB(data) {
  const tableBody = document
    .getElementById("distribucion-camas-table-b")
    .querySelector("tbody");
  tableBody.innerHTML = "";

  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);

    // Agregar evento al botón para mostrar el modal
    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });

    totalCamas += row.totalCamas || 0;
    totalOcupadas += row.ocupadas || 0;
    totalDisponibles += row.disponibles || 0;
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas-b").textContent = totalCamas;
  document.getElementById("footer-total-ocupadas-b").textContent =
    totalOcupadas;
  document.getElementById("footer-total-disponibles-b").textContent =
    totalDisponibles;
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarDistribucionCamasBloqueB();
});

// FINALIZA DISTRIBUCION DE CAMAS BLOQUE B

// Oculta la pantalla de carga después de 3 segundos al cargar la página
window.addEventListener("load", () => {
  setTimeout(() => {
    const loadingScreen = document.getElementById("loading-screen");
    loadingScreen.style.display = "none"; // Oculta la pantalla de carga
  }, 3000); // Espera 3 segundos
});

document.addEventListener("DOMContentLoaded", function () {
  // Manejar el botón de camas disponibles
  document
    .querySelector(".stat-box:nth-child(3)")
    .addEventListener("click", function () {
      toggleTableAndSearch("camas-table-container", "search-bar-disponibles");

      // Asegura que la tabla y barra de ocupadas se oculten al mostrar disponibles
      document.getElementById("ocupadas-table-container").style.display =
        "none";
      document.getElementById("search-bar-ocupadas").style.display = "none";
    });

  // Manejar el botón de camas ocupadas
  document
    .querySelector(".stat-box:nth-child(2)")
    .addEventListener("click", function () {
      toggleTableAndSearch("ocupadas-table-container", "search-bar-ocupadas");

      // Asegura que la tabla y barra de disponibles se oculten al mostrar ocupadas
      document.getElementById("camas-table-container").style.display = "none";
      document.getElementById("search-bar-disponibles").style.display = "none";
    });

  // Función para mostrar/ocultar tabla y barra de búsqueda asociada
  function toggleTableAndSearch(tableId, searchId) {
    const tableElement = document.getElementById(tableId);
    const searchElement = document.getElementById(searchId);

    // Verifica si la tabla o la barra de búsqueda están visibles
    const isVisible =
      tableElement.style.display === "block" ||
      tableElement.style.display === "" ||
      searchElement.style.display === "block" ||
      searchElement.style.display === "";

    if (isVisible) {
      // Oculta ambos elementos
      tableElement.style.display = "none";
      searchElement.style.display = "none";
    } else {
      // Muestra ambos elementos
      tableElement.style.display = "block";
      searchElement.style.display = "block";
    }
  }
});

// Variables para almacenar los valores anteriores

async function fetchData() {
  try {
    console.log("Intentando obtener datos de la API...");
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();
    console.log("Datos obtenidos de la API:", data);

    // Actualiza la fecha y hora del último corte
    const lastUpdate = new Date();
    const lastUpdateElement = document.getElementById("last-update");
    const formattedDate = lastUpdate.toLocaleDateString(); // Obtiene solo la fecha
    const formattedTime = lastUpdate.toLocaleTimeString(); // Obtiene solo la hora
    lastUpdateElement.innerText = `${formattedDate} | ${formattedTime}`; // Formato: fecha | hora

    // Añade una clase para la animación de color
    lastUpdateElement.classList.add("highlight");

    // Remueve la clase después de 5 segundos
    setTimeout(() => {
      lastUpdateElement.classList.remove("highlight");
    }, 6000);

    // Contadores
    let totalOcupadas = 0;
    let totalCamas = data.length; // Total de camas es el número de elementos en los datos

    // Recorre los datos y cuenta solo las camas ocupadas
    data.forEach((row) => {
      if (row.estadoCama === "OCUPADA") {
        totalOcupadas++;
      }
    });

    // Calcula las camas disponibles
    let totalDisponibles = totalCamas - totalOcupadas;

    // Actualiza los números en la interfaz
    document.getElementById("total-ocupadas").innerText = totalOcupadas;
    document.getElementById("total-camas").innerText = totalCamas;
    document.getElementById("total-disponibles").innerText = totalDisponibles;

    // Seleccionar los elementos de los íconos
    const ocupadasIcon = document.getElementById("ocupadas-icon");
    const disponiblesIcon = document.getElementById("disponibles-icon");

    // Lógica de comparación y sincronización
    if (totalOcupadas > previousOcupadas) {
      // Si las camas ocupadas aumentaron
      ocupadasIcon.className = "fas fa-arrow-up";
      ocupadasIcon.style.color = "green";
      disponiblesIcon.className = "fas fa-arrow-down"; // Las camas disponibles disminuyeron
      disponiblesIcon.style.color = "red";
    } else if (totalOcupadas < previousOcupadas) {
      // Si las camas ocupadas disminuyeron
      ocupadasIcon.className = "fas fa-arrow-down";
      ocupadasIcon.style.color = "red";
      disponiblesIcon.className = "fas fa-arrow-up"; // Las camas disponibles aumentaron
      disponiblesIcon.style.color = "green";
    } else {
      // Si no hubo cambios, oculta las flechas
      ocupadasIcon.className = "";
      ocupadasIcon.style.color = "black";
      disponiblesIcon.className = "";
      disponiblesIcon.style.color = "black";
    }

    // Actualiza los valores anteriores
    previousOcupadas = totalOcupadas;
    previousDisponibles = totalDisponibles;

    console.log("Contadores actualizados: ", {
      totalOcupadas,
      totalCamas,
      totalDisponibles,
    });
  } catch (error) {
    console.error("Error al obtener los datos:", error);
  }
}

//BLOQUE C

async function actualizarDistribucionCamasBloqueC() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");
    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "C"
    const bloqueCData = data.filter((cama) => cama.bloque === "C");

    // Agrupar los datos por piso y estación
    const distribucionC = {};
    let totalCamasC = 0;
    let totalOcupadasC = 0;
    let totalDisponiblesC = 0;

    bloqueCData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;

      if (!distribucionC[key]) {
        distribucionC[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria,
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionC[key].totalCamas += 1;
      totalCamasC += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionC[key].ocupadas += 1;
        totalOcupadasC += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionC[key].disponibles += 1;
        totalDisponiblesC += 1;
        distribucionC[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
          sexo:
            cama.sexo === "F"
              ? "Femenino"
              : cama.sexo === "M"
              ? "Masculino"
              : "No especificado",
        });
      }
    });

    const sortedDistribucionC = Object.values(distribucionC).sort((a, b) => {
      if (b.piso !== a.piso) {
        return b.piso - a.piso; // Ordenar por piso de mayor a menor
      }
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    renderizarTablaBloqueC(
      sortedDistribucionC,
      totalCamasC,
      totalOcupadasC,
      totalDisponiblesC
    );
  } catch (error) {
    console.error("Error al obtener y procesar los datos del Bloque C:", error);
  }
}

function renderizarTablaBloqueC(data) {
  const tableBody = document
    .getElementById("distribucion-camas-table-c")
    .querySelector("tbody");
  tableBody.innerHTML = "";

  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);

    // Agregar evento al botón para mostrar el modal
    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });

    totalCamas += row.totalCamas || 0;
    totalOcupadas += row.ocupadas || 0;
    totalDisponibles += row.disponibles || 0;
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas-c").textContent = totalCamas;
  document.getElementById("footer-total-ocupadas-c").textContent =
    totalOcupadas;
  document.getElementById("footer-total-disponibles-c").textContent =
    totalDisponibles;
}

async function actualizarDistribucionCamasBloqueSM() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");
    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "SM"
    const bloqueSMData = data.filter((cama) => cama.bloque === "SM");

    // Agrupar por estación de enfermería
    const distribucionSM = {};
    bloqueSMData.forEach((cama) => {
      const key = cama.estacionEnfermeria;
      if (!distribucionSM[key]) {
        distribucionSM[key] = {
          estacionEnfermeria: key,
          piso: cama.piso, // Asumimos que el piso es el mismo dentro de una estación
          departamento: cama.departamento || "NO ESPECIFICADO",
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [], // Detalles de camas disponibles para el modal
        };
      }

      distribucionSM[key].totalCamas += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionSM[key].ocupadas += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionSM[key].disponibles += 1;
        distribucionSM[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    // Renderizar la tabla con los datos agrupados
    renderizarTablaBloqueSM(Object.values(distribucionSM));
  } catch (error) {
    console.error(
      "Error al obtener y procesar los datos del Bloque SM:",
      error
    );
  }
}

function renderizarTablaBloqueSM(data) {
  const tableBodySM = document
    .getElementById("distribucion-camas-table-sm")
    .querySelector("tbody");
  tableBodySM.innerHTML = "";

  let totalCamasSM = 0;
  let totalOcupadasSM = 0;
  let totalDisponiblesSM = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBodySM.appendChild(tableRow);

    // Sumar totales
    totalCamasSM += row.totalCamas || 0;
    totalOcupadasSM += row.ocupadas || 0;
    totalDisponiblesSM += row.disponibles || 0;

    // Agregar evento para detalles
    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas-sm").textContent =
    totalCamasSM || 0;
  document.getElementById("footer-total-ocupadas-sm").textContent =
    totalOcupadasSM || 0;
  document.getElementById("footer-total-disponibles-sm").textContent =
    totalDisponiblesSM || 0;
}

document.addEventListener("DOMContentLoaded", () => {
  // Inicializar los bloques A, B y C
  actualizarDistribucionCamas();
  actualizarDistribucionCamasBloqueB();
  actualizarDistribucionCamasBloqueC(); // Bloque C
  actualizarDistribucionCamasBloqueSM(); // Bloque SM
});
// fin de bloque SM

//inicio de bloque G

async function actualizarDistribucionCamasBloqueG() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar datos por bloque "G"
    const bloqueGData = data.filter(
      (cama) =>
        cama.bloque === "G" &&
        (cama.departamento.toLowerCase().includes("pediatria clinica") ||
          cama.departamento.toLowerCase().includes("cirugia pediatrica"))
    );

    // Agrupar los datos por estación de enfermería
    const distribucionG = agruparPorEstacion(bloqueGData);

    // Ordenar los datos por piso de mayor a menor
    const sortedDistribucionG = Object.values(distribucionG).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso;
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    // Renderizar la tabla del Bloque G
    renderizarTablaBloqueG(sortedDistribucionG);
  } catch (error) {
    console.error("Error al actualizar los datos del Bloque G:", error);
  }
}

async function actualizarDistribucionCamasBloqueGConFiltro(pisoFiltrado) {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar los datos para el Bloque G y el piso especificado
    const bloqueGData = data.filter(
      (cama) => cama.bloque === "G" && cama.piso === parseInt(pisoFiltrado, 10)
    );

    // Agrupar los datos por estación de enfermería
    const distribucionG = {};
    bloqueGData.forEach((cama) => {
      const key = `${cama.piso}-${cama.estacionEnfermeria}`;
      if (!distribucionG[key]) {
        distribucionG[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria || "NO ESPECIFICADO",
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      distribucionG[key].totalCamas += 1;

      if (cama.estadoCama === "OCUPADA") {
        distribucionG[key].ocupadas += 1;
      } else if (cama.estadoCama === "DISPONIBLE") {
        distribucionG[key].disponibles += 1;
        distribucionG[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }
    });

    // Ordenar los datos
    const sortedDistribucionG = Object.values(distribucionG).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso;
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria);
    });

    // Renderizar la tabla
    renderizarTablaBloqueG(sortedDistribucionG);
  } catch (error) {
    console.error("Error al aplicar el filtro al Bloque G:", error);
  }
}

function renderizarTablaBloqueG(data) {
  const tableBody = document
    .getElementById("distribucion-camas-table-g")
    .querySelector("tbody");
  tableBody.innerHTML = "";

  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);

    totalCamas += row.totalCamas;
    totalOcupadas += row.ocupadas;
    totalDisponibles += row.disponibles;

    // Agregar evento al botón para mostrar el modal
    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles || []);
    });
  });

  // Actualizar los totales en el pie de la tabla
  document.getElementById("footer-total-camas-g").textContent = totalCamas;
  document.getElementById("footer-total-ocupadas-g").textContent =
    totalOcupadas;
  document.getElementById("footer-total-disponibles-g").textContent =
    totalDisponibles;
}

// Llamada inicial para cargar los datos del Bloque G
document.addEventListener("DOMContentLoaded", () => {
  actualizarDistribucionCamasBloqueG();
});

// IDs de todos los filtros

// Desactivar todos los filtros y restaurar los datos originales

// Evento para el filtro de Obstetricia

async function aplicarFiltroObstetricia() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");

    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Filtrar camas del piso 5
    const filtroObstetricia = data.filter((cama) => cama.piso === 5);

    // Filtrar y renderizar datos por bloque
    filtrarDatosPorBloque(filtroObstetricia, "A");
    filtrarDatosPorBloque(filtroObstetricia, "B");
    filtrarDatosPorBloque(filtroObstetricia, "C");
    filtrarDatosPorBloque(filtroObstetricia, "G"); // Agregar Bloque G si aplica
    filtrarDatosPorBloque(filtroObstetricia, "SM");
    filtrarDatosPorBloque(filtroObstetricia, "Todos"); // Agregar lógica del Bloque Todos
  } catch (error) {
    console.error("Error al aplicar el filtro de Obstetricia:", error);
  }
}

filterButtons.obstetricia.addEventListener("click", () => {
  desactivarOtrosFiltros("obstetricia"); // Desactiva otros filtros
  activeFilters.obstetricia = true; // Activa el filtro actual
  filterButtons.obstetricia.style.backgroundColor = "#4faef7"; // Activa el botón visualmente
  aplicarFiltroObstetricia(); // Aplica el filtro correspondiente
});

document
  .getElementById("filter-selector")
  .addEventListener("change", function () {
    const selectedFilter = this.value;
    switch (selectedFilter) {
      case "adulto":
        aplicarFiltroAdulto();
        break;
      case "pediatria":
        aplicarFiltroPediatria();
        break;
      case "obstetricia":
        aplicarFiltroObstetricia();
        break;
      default:
        // Aquí puedes decidir qué hacer si no hay filtro seleccionado
        break;
    }
  });

// Llama a fetchData cada minuto para actualizar los datos
fetchData();
setInterval(fetchData, 60000); // Llama a fetchData cada 60 segundos

// Aplicar filtros a través del selector
document.addEventListener("DOMContentLoaded", function () {
  const filterSelector = document.getElementById("filter-selector");

  if (filterSelector) {
    filterSelector.addEventListener("change", function () {
      const selectedFilter = this.value;

      // Desactivar cualquier filtro activo anterior
      desactivarOtrosFiltros();

      // Aplicar el filtro seleccionado
      switch (selectedFilter) {
        case "adulto":
          aplicarFiltroAdulto();
          break;
        case "pediatria":
          aplicarFiltroPediatria();
          break;
        case "obstetricia":
          aplicarFiltroObstetricia();
          break;
        default:
          restaurarDatosOriginales();
          break;
      }
    });
  }

  // Inicialización
  mostrarBloque("todos");
  fetchData();
  setInterval(fetchData, 60000);
});

// Inicia el efecto de escritura
type();

// Función para desactivar filtros
function desactivarOtrosFiltros() {
  // Restablecer estado de filtros
  const filterSelector = document.getElementById("filter-selector");
  if (filterSelector) {
    filterSelector.value = ""; // Resetear selector
  }

  // Restablecer estados
  Object.keys(activeFilters).forEach((key) => {
    activeFilters[key] = false;
  });
}

// Agregar función para mostrar todos los bloques
async function actualizarDistribucionCamasTodos() {
  try {
    const response = await fetch("http://10.0.61.41:3000/api/datos-filtrados");
    if (!response.ok) {
      throw new Error(`Error en la respuesta de la API: ${response.status}`);
    }

    const data = await response.json();

    // Agrupar los datos por bloque, piso y estación
    const distribucion = data.reduce((acc, cama) => {
      const key = `${cama.bloque}-${cama.piso}-${cama.estacionEnfermeria}`;
      if (!acc[key]) {
        acc[key] = {
          piso: cama.piso,
          departamento: cama.departamento || "NO ESPECIFICADO",
          estacionEnfermeria: cama.estacionEnfermeria || "NO ESPECIFICADO",
          totalCamas: 0,
          ocupadas: 0,
          disponibles: 0,
          camasDisponibles: [],
        };
      }

      acc[key].totalCamas++;
      if (cama.estadoCama === "OCUPADA") {
        acc[key].ocupadas++;
      } else if (cama.estadoCama === "DISPONIBLE") {
        acc[key].disponibles++;
        acc[key].camasDisponibles.push({
          cama: cama.cama,
          servicio: cama.servicio || "No especificado",
        });
      }

      return acc;
    }, {});

    // Ordenar los datos
    const datosOrdenados = Object.values(distribucion).sort((a, b) => {
      if (b.piso !== a.piso) return b.piso - a.piso; // Sort by floor first (descending)
      if (a.bloque !== b.bloque) return a.bloque.localeCompare(b.bloque); // Then by block
      return a.estacionEnfermeria.localeCompare(b.estacionEnfermeria); // Finally by station
    });

    renderizarTablaTodos(datosOrdenados);
  } catch (error) {
    console.error("Error al obtener datos de todos los bloques:", error);
  }
}

function renderizarTablaTodos(data) {
  const tableBody = document
    .getElementById("distribucion-camas-table-todos")
    .querySelector("tbody");
  tableBody.innerHTML = "";

  let totalCamas = 0;
  let totalOcupadas = 0;
  let totalDisponibles = 0;

  data.forEach((row, index) => {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
      <td>${row.piso}</td>
      <td>${row.departamento}</td>
      <td>${row.estacionEnfermeria}</td>
      <td>${row.totalCamas}</td>
      <td>${row.ocupadas}</td>
      <td>${row.disponibles}</td>
      <td>
        <button class="detalle-button" data-index="${index}">VER</button>
      </td>
    `;
    tableBody.appendChild(tableRow);

    totalCamas += row.totalCamas;
    totalOcupadas += row.ocupadas;
    totalDisponibles += row.disponibles;

    tableRow.querySelector(".detalle-button").addEventListener("click", () => {
      mostrarDetalle(row.camasDisponibles);
    });
  });

  // Actualizar totales
  document.getElementById("footer-total-camas-todos").textContent = totalCamas;
  document.getElementById("footer-total-ocupadas-todos").textContent =
    totalOcupadas;
  document.getElementById("footer-total-disponibles-todos").textContent =
    totalDisponibles;
}
