document.getElementById("login-form").addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: username, password: password }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.full_name) {
      sessionStorage.setItem("loggedIn", "true");
      window.location.href = "graficos.html";
    } else {
      document.getElementById("error-message").innerText = "Usuario o contraseña incorrectos.";
    }
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    document.getElementById("error-message").innerText = "Error al iniciar sesión. Inténtelo de nuevo.";
  }
});
