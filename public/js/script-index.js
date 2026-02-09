// Variables globales
let previousOcupadas = 0;
let previousDisponibles = 0;
let availabilityChart;
let frequencyPolygonChart;
let barChart;
let lastEnabledBeds = [];

// Esperar a que el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", function () {
  // Iniciar actualización de datos
  fetchData();
  setInterval(fetchData, 60000); // Actualizar datos cada 60 segundos
});

// Función para obtener y actualizar los datos
async function fetchData() {
  try {
    console.log("Intentando obtener datos de la API...");
    const response = await fetch("http://10.0.61.75:3000/api/datos-filtrados");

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

    // Actualizar gráfico de pastel
    actualizarGrafico(data);

    // Actualizar gráfico de barras de frecuencias
    actualizarFrecuenciaBarChart(data);

    // Actualizar gráfico de barras
    actualizarBarChart(data);

    // Actualizar últimas camas habilitadas
    actualizarUltimasCamas(data);
  } catch (error) {
    console.error("Error al obtener los datos:", error);
  }
}

// Redireccionar a home.html al hacer clic en la tarjeta de Total de Camas
document
  .getElementById("total-camas-box")
  .addEventListener("click", function () {
    window.location.href = "home.html"; // Redirecciona a la página deseada
  });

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

// Oculta la pantalla de carga después de 3 segundos al cargar la página
window.addEventListener("load", () => {
  setTimeout(() => {
    const loadingScreen = document.getElementById("loading-screen");
    loadingScreen.style.display = "none"; // Oculta la pantalla de carga
  }, 3000); // Espera 3 segundos
});

// Función para actualizar el gráfico de pastel
function actualizarGrafico(data) {
  const gerencias = {};

  // Agrupar camas disponibles por gerencia
  data.forEach((row) => {
    if (row.estadoCama === "DISPONIBLE") {
      const gerencia = row.gerencia || "No especificado";
      if (!gerencias[gerencia]) {
        gerencias[gerencia] = 0;
      }
      gerencias[gerencia]++;
    }
  });

  const labels = Object.keys(gerencias);
  const values = Object.values(gerencias);

  // Crear o actualizar el gráfico de pastel
  const ctx = document.getElementById("availabilityChart").getContext("2d");
  if (availabilityChart) {
    availabilityChart.data.labels = labels;
    availabilityChart.data.datasets[0].data = values;
    availabilityChart.update();
  } else {
    availabilityChart = new Chart(ctx, {
      type: "pie",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Camas Disponibles por Gerencia",
            data: values,
            backgroundColor: [
              "#FF6384",
              "#36A2EB",
              "#FFCE56",
              "#4BC0C0",
              "#9966FF",
              "#FF9F40",
            ],
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "top",
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const label = context.label || "";
                const value = context.raw || 0;
                return `${label}: ${value}`;
              },
            },
          },
          datalabels: {
            formatter: (value, ctx) => {
              let sum = 0;
              let dataArr = ctx.chart.data.datasets[0].data;
              dataArr.forEach((data) => {
                sum += data;
              });
              let percentage = ((value * 100) / sum).toFixed(2) + "%";
              return percentage;
            },
            color: "#fff",
            font: {
              weight: "bold",
            },
            display: "auto", // Mostrar siempre las etiquetas
          },
        },
      },
    });
  }
}

// Función para actualizar el gráfico de barras de frecuencias
function actualizarFrecuenciaBarChart(data) {
  const departamentos = {};

  // Agrupar camas por departamento y estado
  data.forEach((row) => {
    const departamento = row.departamento || "No especificado";
    if (!departamentos[departamento]) {
      departamentos[departamento] = { ocupadas: 0, disponibles: 0 };
    }
    if (row.estadoCama === "OCUPADA") {
      departamentos[departamento].ocupadas++;
    } else if (row.estadoCama === "DISPONIBLE") {
      departamentos[departamento].disponibles++;
    }
  });

  const labels = Object.keys(departamentos);
  const ocupadasData = labels.map((label) => departamentos[label].ocupadas);
  const disponiblesData = labels.map((label) => departamentos[label].disponibles);

  // Crear o actualizar el gráfico de barras
  const ctx = document.getElementById("frequencyBarChart").getContext("2d");
  if (frequencyPolygonChart) {
    frequencyPolygonChart.destroy();
  }
  frequencyPolygonChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Camas Ocupadas",
          data: ocupadasData,
          backgroundColor: "rgb(219, 0, 26)",
          borderColor: "rgb(219, 0, 26)",
          borderWidth: 1,
        },
        {
          label: "Camas Disponibles",
          data: disponiblesData,
          backgroundColor: "rgb(41, 158, 113)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const label = context.dataset.label || "";
              const value = context.raw || 0;
              return `${label}: ${value}`;
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          title: {
            display: true,
            text: "Departamentos",
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          title: {
            display: true,
            text: "Cantidad de Camas",
          },
        },
      },
    },
  });
}

// Función para actualizar el gráfico de barras
function actualizarBarChart(data) {
  const departamentos = {};

  // Agrupar camas por departamento y estado
  data.forEach((row) => {
    const departamento = row.departamento || "No especificado";
    if (!departamentos[departamento]) {
      departamentos[departamento] = { ocupadas: 0, disponibles: 0, total: 0 };
    }
    if (row.estadoCama === "OCUPADA") {
      departamentos[departamento].ocupadas++;
    } else if (row.estadoCama === "DISPONIBLE") {
      departamentos[departamento].disponibles++;
    }
    departamentos[departamento].total++;
  });

  const labels = Object.keys(departamentos);
  const ocupadas = labels.map(
    (label) =>
      (departamentos[label].ocupadas / departamentos[label].total) * 100
  );
  const disponibles = labels.map(
    (label) =>
      (departamentos[label].disponibles / departamentos[label].total) * 100
  );

  // Crear o actualizar el gráfico de barras
  const ctx = document.getElementById("barChart").getContext("2d");
  if (barChart) {
    barChart.data.labels = labels;
    barChart.data.datasets[0].data = disponibles;
    barChart.data.datasets[1].data = ocupadas;
    barChart.update();
  } else {
    barChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Camas Disponibles (%)",
            data: disponibles,
            backgroundColor: ctx.createPattern(
              createAvailablePatternCanvas(),
              "repeat"
            ),
            borderColor: "rgba(75, 192, 192, 1)",
            borderWidth: 1,
          },
          {
            label: "Camas Ocupadas (%)",
            data: ocupadas,
            backgroundColor: ctx.createPattern(
              createOccupiedPatternCanvas(),
              "repeat"
            ),
            borderColor: "rgb(219, 0, 26)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        indexAxis: "y", // Cambiar a gráfico de barras horizontal
        responsive: true,
        maintainAspectRatio: false, // Permitir cambiar la altura
        plugins: {
          legend: {
            position: "top",
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const label = context.dataset.label || "";
                const value = context.raw || 0;
                return `${label}: ${value.toFixed(2)}%`;
              },
            },
          },
          datalabels: {
            anchor: 'end',
            align: 'top',
            formatter: (value) => `${value.toFixed(2)}%`,
            color: '#000',
            font: {
              weight: 'bold',
            },
          },
        },
        animation: {
          duration: 2000,
          easing: "easeInOutBounce",
        },
        scales: {
          x: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Porcentaje de Camas",
            },
          },
          y: {
            title: {
              display: true,
              text: "Departamentos",
            },
          },
        },
        hover: {
          animationDuration: 1000,
        },
      },
    });
  }
}

// Función para crear un canvas con el patrón de fondo para camas disponibles
function createAvailablePatternCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 20;
  canvas.height = 20;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(75, 192, 192, 0.2)";
  ctx.fillRect(0, 0, 20, 20);

  ctx.strokeStyle = "rgba(75, 192, 192, 1)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 20);
  ctx.stroke();

  return canvas;
}

// Función para crear un canvas con el patrón de fondo para camas ocupadas
function createOccupiedPatternCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 20;
  canvas.height = 20;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(255, 99, 132, 0.2)";
  ctx.fillRect(0, 0, 20, 20);

  ctx.strokeStyle = "rgba(255, 99, 132, 1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, 20);
  ctx.stroke();

  return canvas;
}

// Función para actualizar las últimas camas habilitadas
function actualizarUltimasCamas(data) {
  const nuevasCamas = data.filter((row) => row.estadoCama === "DISPONIBLE");

  // Actualizar la lista de las últimas camas habilitadas
  nuevasCamas.forEach((cama) => {
    if (!lastEnabledBeds.some((bed) => bed.cama === cama.cama)) {
      lastEnabledBeds.unshift(cama);
      if (lastEnabledBeds.length > 18) {
        lastEnabledBeds.pop();
      }
    }
  });

  // Renderizar la lista de las últimas camas habilitadas
  const ultimasCamasContainer = document.getElementById("ultimas-camas-habilitadas");
  ultimasCamasContainer.innerHTML = lastEnabledBeds
    .map(
      (cama) => `
      <div class="cama-item enabled">
        <span>${cama.cama}</span> - <span>${cama.departamento}</span> - <span>${cama.estacionEnfermeria}</span>
      </div>
    `
    )
    .join("");
}
