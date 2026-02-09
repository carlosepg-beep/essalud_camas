document.addEventListener('DOMContentLoaded', async () => {
  const fetchUsers = async () => {
    const response = await fetch('http://10.0.61.75:3001/users'); // Cambia localhost a la dirección IP del servidor
    const data = await response.json();
    return data.users;
  };

  const fetchSynthesizedUsers = async () => {
    const response = await fetch('http://10.0.61.75:3001/synthesized-users'); // Cambia localhost a la dirección IP del servidor
    const data = await response.json();
    return data;
  };

  const fetchRequests = async () => {
    const response = await fetch('http://10.0.61.75:3001/requests'); // Cambia localhost a la dirección IP del servidor
    const data = await response.json();
    return data.requests;
  };

  let loginChartInstance;

  const fetchLoginFrequency = async () => {
    try {
      const response = await fetch('http://10.0.61.75:3000/login-frequency'); // Ensure this is the correct port
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.frequency;
    } catch (error) {
      console.error('Error fetching login frequency:', error);
      return [];
    }
  };

  const renderUsers = async (tableId) => {
    const synthesizedUsers = await fetchSynthesizedUsers();
    const tbody = document.getElementById(tableId).querySelector('tbody');
    tbody.innerHTML = '';
    synthesizedUsers.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `<td>${user.nombre}</td><td>${user.correo}</td><td>${user.contraseña}</td><td>${user.login_count}</td><td>${user.last_login}</td>`;
      tbody.appendChild(row);
    });
  };

  const renderRequests = (requests) => {
    const tbody = document.getElementById('requests-table').querySelector('tbody');
    tbody.innerHTML = '';
    requests.forEach(request => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${request.full_name}</td>
        <td>${request.email}</td>
        <td>${request.password}</td>
        <td>${request.role}</td>
        <td>
          <button class="register-user-button" data-email="${request.email}" data-name="${request.full_name}" data-password="${request.password}" data-role="${request.role}">Registrar Usuario</button>
          <button class="deny-user-button" data-email="${request.email}">Denegar Registro</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  };

  const renderDeleteUsers = async () => {
    const synthesizedUsers = await fetchSynthesizedUsers();
    const tbody = document.getElementById('delete-users-table').querySelector('tbody');
    tbody.innerHTML = '';
    synthesizedUsers.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `<td>${user.correo}</td><td>${user.nombre}</td><td><button class="delete-button" data-email="${user.correo}" data-name="${user.nombre}">Eliminar</button></td>`;
      tbody.appendChild(row);
    });
  };

  const renderLoginChart = async () => {
    const frequencyData = await fetchLoginFrequency();
    const ctx = document.getElementById('frequencyChart').getContext('2d');
    
    if (loginChartInstance) {
      loginChartInstance.destroy();
    }

    loginChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: frequencyData.map(item => item.date),
        datasets: [{
          label: 'Frecuencia de Ingresos',
          data: frequencyData.map(item => item.count),
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1
        }]
      },
      options: {
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  };

  const deleteUser = async (email) => {
    const response = await fetch(`http://10.0.61.71:3001/delete/${email}`, { // Cambia localhost a la dirección IP del servidor
      method: 'DELETE'
    });
    const data = await response.json();
    alert(data.message);
    if (response.status === 200) {
      await renderDeleteUsers();
    }
  };

  const registerUser = async (fullName, email, password, role) => {
    const response = await fetch('http://10.0.61.71:3001/register-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, role })
    });
    const data = await response.json();
    alert(data.message);
    if (response.status === 201) {
      await fetchRequests();
    }
  };

  const denyUser = async (email) => {
    const response = await fetch(`http://10.0.61.71:3001/delete-request/${email}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error);
    }
    const data = await response.json();
    alert(data.message);
    if (response.status === 200) {
      await fetchRequests();
    }
  };

  document.getElementById('home-button').addEventListener('click', async () => {
    await renderLoginChart();
    setActiveSection('home-section');
  });

  document.getElementById('view-users').addEventListener('click', async () => {
    await renderUsers('users-table');
    setActiveSection('users-section');
  });

  document.getElementById('register-user').addEventListener('click', () => {
    setActiveSection('register-section');
  });

  document.getElementById('delete-user').addEventListener('click', async () => {
    await renderDeleteUsers();
    setActiveSection('delete-section');
  });

  document.getElementById('view-requests').addEventListener('click', async () => {
    const requests = await fetchRequests();
    renderRequests(requests);
    setActiveSection('requests-section');
  });

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('full-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('role').value;
    const response = await fetch('http://10.0.61.71:3001/register-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, role })
    });
    const data = await response.json();
    alert(data.message);
    if (response.status === 201) {
      document.getElementById('register-form').reset();
    }
  });

  document.getElementById('logout-button').addEventListener('click', () => {
    window.location.href = '../../index.html';
  });

  document.getElementById('search-users').addEventListener('input', async (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const synthesizedUsers = await fetchSynthesizedUsers();
    const filteredUsers = synthesizedUsers.filter(user => user.nombre.toLowerCase().includes(searchTerm));
    const tbody = document.getElementById('users-table').querySelector('tbody');
    tbody.innerHTML = '';
    filteredUsers.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `<td>${user.nombre}</td><td>${user.correo}</td><td>${user.contraseña}</td><td>${user.login_count}</td><td>${user.last_login}</td>`;
      tbody.appendChild(row);
    });
  });

  document.getElementById('search-delete-users').addEventListener('input', async (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const synthesizedUsers = await fetchSynthesizedUsers();
    const filteredUsers = synthesizedUsers.filter(user => user.nombre.toLowerCase().includes(searchTerm));
    const tbody = document.getElementById('delete-users-table').querySelector('tbody');
    tbody.innerHTML = '';
    filteredUsers.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `<td>${user.correo}</td><td>${user.nombre}</td><td><button class="delete-button" data-email="${user.correo}" data-name="${user.nombre}">Eliminar</button></td>`;
      tbody.appendChild(row);
    });
  });

  document.getElementById('delete-users-table').addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-button')) {
      const email = e.target.getAttribute('data-email');
      const name = e.target.getAttribute('data-name');
      await deleteUser(email);
    }
  });

  document.getElementById('requests-table').addEventListener('click', async (e) => {
    if (e.target.classList.contains('register-user-button')) {
      const email = e.target.getAttribute('data-email');
      const name = e.target.getAttribute('data-name');
      const password = e.target.getAttribute('data-password');
      const role = e.target.getAttribute('data-role');
      showModal(`¿Estás seguro de registrar a ${name}?`, async () => {
        await registerUser(name, email, password, role);
        e.target.closest('tr').remove();
        closeModal();
      });
    } else if (e.target.classList.contains('deny-user-button')) {
      const email = e.target.getAttribute('data-email');
      showModal(`¿Estás seguro de denegar el registro de ${email}?`, async () => {
        await denyUser(email);
        e.target.closest('tr').remove();
        closeModal();
      });
    }
  });

  // Obtener el nombre del usuario desde la URL
  const urlParams = new URLSearchParams(window.location.search);
  const userName = urlParams.get('name');
  if (userName) {
    const currentHour = new Date().getHours();
    let greeting;
    if (currentHour < 12) {
      greeting = 'Buenos días';
    } else if (currentHour < 18) {
      greeting = 'Buenas tardes';
    } else {
      greeting = 'Buenas noches';
    }
    document.getElementById('welcome-message').textContent = `${greeting}, ${userName}`;
  }

  // Mostrar la sección de inicio por defecto
  document.getElementById('view-users').click();

  // Actualizar la tabla de usuarios registrados cada 10 segundos
  setInterval(async () => {
    if (document.getElementById('users-section').style.display === 'block') {
      await renderUsers('users-table');
    }
    if (document.getElementById('home-section').style.display === 'block') {
      await renderLoginChart();
    }
  }, 10000);

  // Handle download text file button click
  const downloadTextButton = document.getElementById('download-text');
  if (downloadTextButton) {
    downloadTextButton.addEventListener('click', async () => {
      try {
        const response = await fetch('http://10.0.61.75:3001/download-users-text', {
          method: 'GET',
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'usuarios.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (error) {
        console.error('Error al descargar el archivo de texto:', error);
        alert('Error al descargar el archivo de texto. Por favor, inténtelo de nuevo más tarde.');
      }
    });
  }

  // Handle download Excel file button click
  const downloadExcelButton = document.getElementById('download-excel');
  if (downloadExcelButton) {
    downloadExcelButton.addEventListener('click', () => {
      window.open('http://10.0.61.75:3002/download', '_blank');
    });
  }
});

function setActiveSection(sectionId) {
  document.querySelectorAll('.main-content section').forEach(section => {
    section.classList.remove('active');
  });
  document.getElementById(sectionId).classList.add('active');
}

function showModal(message, onConfirm) {
  const modal = document.getElementById('confirmation-modal');
  const messageElement = document.getElementById('confirmation-message');
  const confirmButton = document.getElementById('confirm-action-button');
  const cancelButton = document.getElementById('cancel-action-button');
  const closeButton = document.querySelector('.close');

  messageElement.textContent = message;
  modal.style.display = 'block';

  confirmButton.onclick = onConfirm;
  cancelButton.onclick = closeModal;
  closeButton.onclick = closeModal;

  window.onclick = (event) => {
    if (event.target === modal) {
      closeModal();
    }
  };
}

function closeModal() {
  const modal = document.getElementById('confirmation-modal');
  modal.style.display = 'none';
}
