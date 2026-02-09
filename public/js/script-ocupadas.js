document.addEventListener("DOMContentLoaded", async () => {
  try {
    console.log("Intentando obtener datos de la API...");
    const response = await fetch("http://10.0.61.75:3000/api/datos-filtrados");
    const data = await response.json();

    console.log("Datos obtenidos de la API:", data);

    const camasOcupadas = data.filter((cama) => cama.estadoCama === "OCUPADA");
    console.log("Camas ocupadas filtradas:", camasOcupadas);

    const tableBody = document.querySelector("#ocupadas-table tbody");
    tableBody.innerHTML = ""; // Limpiar el contenido existente
    camasOcupadas.forEach((cama) => {
      console.log("Procesando cama:", cama);
// 👉 Calcular estancia hospitalaria
  if (cama.fechaactual && cama.fec_ingr) {
    const fechaActual = new Date(cama.fechaactual);
    const fechaIngreso = new Date(cama.fec_ingr);

    if (!isNaN(fechaActual) && !isNaN(fechaIngreso)) {
      cama.estanciaHosp = Math.floor(
        (fechaActual - fechaIngreso) / (1000 * 60 * 60 * 24)
      );
    } else {
      cama.estanciaHosp = "No especificado";
    }
  } else {
    cama.estanciaHosp = "No especificado";
  }
      // Determinar el color del círculo basado en estanciaHosp
      let color;
      if (cama.estanciaHosp <= 10) {
        color = "green";
      } else if (cama.estanciaHosp <= 12) {
        color = "yellow";
      } else {
        color = "red";
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${cama.piso}</td>
        <td>${cama.estacionEnfermeria}</td>
        <td>${cama.departamento}</td>
        <td>${cama.cama}</td>
        <td>${cama.docPaciente}</td>
        <td>${cama.paciente}</td>
        <td>${cama.estanciaServicio}</td>
        <td>${cama.estanciaHosp}</td>
        <td><span class="circle" style="background-color: ${color};"></span></td>
      `;
      tableBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error al obtener los datos:", error);
  }
});