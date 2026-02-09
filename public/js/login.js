document.getElementById("login-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  console.log(`Attempting login with email: ${email} and password: ${password}`); // Log de depuración

  const response = await fetch("http://10.0.61.75:3001/login", { // Asegúrate de que la URL sea correcta
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    console.error("Error al iniciar sesión:", response.statusText);
    alert("Login failed");
    return;
  }

  const data = await response.json();
  console.log(`Response from server: ${JSON.stringify(data)}`); // Log de depuración

  if (response.status === 200) {
    console.log(`Login successful, user access level: ${data.acceso}`); // Log de depuración
    if (data.acceso === 1) {
      console.log("Redirecting to admin.html"); // Log de depuración
      window.location.href = "admin.html?name=" + encodeURIComponent(data.full_name);
    } else if (data.acceso === 2) {
      console.log("Redirecting to usuarios.html"); // Log de depuración
      window.location.href = "usuarios.html?name=" + encodeURIComponent(data.full_name);
    } else {
      console.error("Acceso no válido:", data.acceso);
      alert("Acceso no válido");
    }
  } else {
    console.error("Login failed with status:", response.status); // Log de depuración
    alert(data.message);
  }
});
