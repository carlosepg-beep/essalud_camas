document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = {
    adulto: document.getElementById("filter1"),
    pediatria: document.getElementById("filter2"),
    obstetricia: document.getElementById("filter3"),
    saludMental: document.getElementById("filter4"),
  };

  const totalCamasElement = document.getElementById("total-camas");
  const totalOcupadasElement = document.getElementById("total-ocupadas");
  const lastUpdateElement = document.getElementById("last-update");
  const searchInput = document.getElementById("search-input");

  let activeFilter = null; // Almacena el filtro activo actualmente

  // Desactiva todos los filtros
  function desactivarFiltros() {
    for (let key in filterButtons) {
      filterButtons[key].style.backgroundColor = ""; // Restablecer color del botón
    }
    activeFilter = null; // Ningún filtro activo
  }

  // Actualiza la tabla sin filtros y muestra estadísticas
  async function actualizarTabla() {
    try {
      const response = await fetch("http://10.0.61.75:3000/api/datos-filtrados");
      if (!response.ok) {
        throw new Error(`Error en la API: ${response.status}`);
      }
  
      const data = await response.json();
  
      // Filtra solo las camas ocupadas
      const camasOcupadas = data.filter((cama) => cama.estadoCama === "OCUPADA");
  
      // Calcula estadísticas generales
      totalCamasElement.textContent = data.length; // Total de camas
      totalOcupadasElement.textContent = camasOcupadas.length; // Total ocupadas
  
      // Actualiza la última fecha y hora
      const lastUpdate = new Date();
      lastUpdateElement.textContent = `${lastUpdate.toLocaleDateString()} | ${lastUpdate.toLocaleTimeString()}`;
  
      // Renderiza la tabla con las camas ocupadas
      console.log("Camas ocupadas desde la API:", camasOcupadas);
      renderizarTabla(camasOcupadas);
    } catch (error) {
      console.error("Error al actualizar los datos:", error);
      renderizarError("Error al cargar los datos.");
    }
  }

  async function obtenerYFiltrarDatos(filtro) {
    try {
      const response = await fetch(
        "http://10.0.61.75:3000/api/datos-filtrados"
      );
      if (!response.ok) {
        throw new Error(`Error en la API: ${response.status}`);
      }

      const data = await response.json();
      let datosFiltrados;

      switch (filtro) {
        case "adulto":
          datosFiltrados = data.filter((cama) => {
            const departamento = cama.departamento
              ? cama.departamento.toUpperCase()
              : "";
            const estacionEnfermeria = cama.estacionEnfermeria
              ? cama.estacionEnfermeria.toUpperCase()
              : "";

            // Excluir Pediatría, Obstetricia y Bloque SM
            return (
              !departamento.includes("PEDIATRIA") &&
              !departamento.includes("OBSTETRICIA") &&
              !estacionEnfermeria.includes("PEDIATRICA") &&
              cama.bloque !== "SM" && cama.estadoCama === "OCUPADA"&&
      estacionEnfermeria !== "HEMATO.PEDIAT. 3G" &&
      estacionEnfermeria !== "ONCOLOGIA PEDIAT. 3G"
            );
          });
          break;

        case "pediatria":
          datosFiltrados = data.filter((cama) => {
            const departamento = cama.departamento
              ? cama.departamento.toUpperCase()
              : "";
            const estacionEnfermeria = cama.estacionEnfermeria
              ? cama.estacionEnfermeria.toUpperCase()
              : "";

            return (
              (departamento.includes("PEDIATRIA") || estacionEnfermeria.includes("PEDIATRICA"))||
        estacionEnfermeria === "HEMATO.PEDIAT. 3G" ||
        estacionEnfermeria === "ONCOLOGIA PEDIAT. 3G" &&
      cama.estadoCama === "OCUPADA"
            );
          });
          break;

        case "obstetricia":
          datosFiltrados = data.filter(
            (cama) => cama.piso && cama.piso === 5 && cama.estadoCama === "OCUPADA" // Solo camas del piso 5
          );
          break;

        case "saludMental":
          datosFiltrados = data.filter(
            (cama) => cama.bloque === "SM" && cama.estadoCama === "OCUPADA"
          );
          break;

        default:
          datosFiltrados = data; // Sin filtro
          break;
      }

      // Renderiza la tabla filtrada
      console.log("Datos filtrados (" + filtro + "):", datosFiltrados);
      renderizarTabla(datosFiltrados);

      // Actualiza estadísticas para datos filtrados
      totalCamasElement.textContent = datosFiltrados.length;
      totalOcupadasElement.textContent = datosFiltrados.filter(
        (cama) => cama.estadoCama === "OCUPADA"
      ).length;
    } catch (error) {
      console.error("Error al obtener o filtrar los datos:", error);
      renderizarError("Error al cargar los datos filtrados.");
    }
  }

  // Renderiza la tabla con datos (filtrados o completos)
  function renderizarTabla(datos) {
    const tableBody = document.querySelector("#ocupadas-table tbody");
    tableBody.innerHTML = ""; // Limpia el contenido previo

    if (datos.length === 0) {
      const noDataRow = document.createElement("tr");
      noDataRow.innerHTML = `<td colspan="6">No hay datos disponibles</td>`;
      tableBody.appendChild(noDataRow);
      return;
    }
    

    // Ordenar los datos por piso de mayor a menor
    datos.sort((a, b) => b.piso - a.piso);

    datos.forEach((cama) => {
      const row = document.createElement("tr");
      // Determinar el color del círculo basado en estanciaHosp
      let color;
      if (cama.estanciaHosp <= 10) {
        color = "Green";
      } else if (cama.estanciaHosp <= 12) {
        color = "yellow";
      } else {
        color = "red";
      }

      row.innerHTML = `
        <td>${cama.piso || "NO ESPECIFICADO"}</td>
        <td>${cama.estacionEnfermeria || "NO ESPECIFICADO"}</td>
        <td>${cama.departamento || "NO ESPECIFICADO"}</td>
        <td>${cama.cama || "NO ESPECIFICADO"}</td>
        <td>${cama.docPaciente || "NO ESPECIFICADO"}</td>
        <td class="nombre-paciente">${cama.paciente || "NO ESPECIFICADO"}</td>
        <td>${cama.estanciaServicio || "NO ESPECIFICADO"}</td>
        <td>${cama.estanciaHosp || "NO ESPECIFICADO"}</td>
        <td><span class="circle" style="background-color: ${color}; display: inline-block; width: 25px; height: 25px; border-radius: 50%; border: 2px solid black"></span></td>
      `
      tableBody.appendChild(row);
    });
  }

  // Muestra un mensaje de error en la tabla
  function renderizarError(mensaje) {
    const tableBody = document.querySelector("#ocupadas-table tbody");
    tableBody.innerHTML = `<tr><td colspan="6">${mensaje}</td></tr>`;
  }

  // Agregar eventos a los botones de filtro
  for (let key in filterButtons) {
    filterButtons[key].addEventListener("click", () => {
      if (activeFilter === key) {
        // Si ya está activo, desactivar y mostrar todos los datos
        desactivarFiltros();
        actualizarTabla(); // Muestra los datos originales
      } else {
        // Activar nuevo filtro y desactivar los demás
        desactivarFiltros();
        activeFilter = key;
        filterButtons[key].style.backgroundColor = "#4faef7"; // Indicar que está activo
        obtenerYFiltrarDatos(key); // Aplicar el filtro seleccionado
      }
    });
  }

  // Event listener for "Reiniciar Filtros" button
  const clearFiltersButton = document.getElementById("clear-filters");
  if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", () => {
      desactivarFiltros();
      actualizarTabla();
    });
  }

  // Event listener for search input
  searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase();
    const rows = document.querySelectorAll("#ocupadas-table tbody tr");

    rows.forEach((row) => {
      const nombrePacienteCell = row.querySelector(".nombre-paciente");
      const nombrePaciente = nombrePacienteCell.textContent.toLowerCase();

      if (nombrePaciente.includes(searchTerm)) {
        const regex = new RegExp(`(${searchTerm})`, "gi");
        nombrePacienteCell.innerHTML = nombrePaciente.replace(
          regex,
          "<mark>$1</mark>"
        );
        row.style.display = ""; // Mostrar fila
      } else {
        nombrePacienteCell.innerHTML = nombrePaciente; // Restablecer contenido original
        row.style.display = "none"; // Ocultar fila
      }
    });
  });

  // Cargar datos iniciales
  actualizarTabla();
});
