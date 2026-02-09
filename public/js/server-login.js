const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const xlsx = require('xlsx');
const session = require('express-session'); // Ensure this line is present
const cron = require('node-cron'); // Import node-cron

const app = express();
const dbPath = path.resolve(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath);

app.use(bodyParser.json());
app.use(cors({
  origin: 'http://10.0.61.41:3000', // Replace with your frontend origin
  credentials: true
})); // Usar el middleware cors

// Configurar sesiones
app.use(session({
  secret: 'your_secret_key', // Cambia esto por una clave secreta segura
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, httpOnly: true, sameSite: 'lax' } // Cambia a true si usas HTTPS
}));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../../public')));

// Ruta para servir index.html
app.get('/', (req, res) => {
  console.log('Serving index.html');
  res.sendFile(path.join(__dirname, '../../public/usuarios.html'));
});

// Ruta para servir api-login.html
app.get('/api/login', (req, res) => {
  console.log('Serving api-login.html');
  res.sendFile(path.join(__dirname, '../../public/api-login.html'));
});

let users = [];

// Función para leer datos del archivo Excel
const readExcelData = () => {
  const workbook = xlsx.readFile(path.resolve(__dirname, '../../public/js/USUARIOS.xlsx'));
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  users = xlsx.utils.sheet_to_json(sheet);
  console.log('Excel data updated:', users);
};

// Función para escribir datos en el archivo Excel
const writeExcelData = (data) => {
  const workbook = xlsx.readFile(path.resolve(__dirname, '../../public/js/USUARIOS.xlsx'));
  const sheetName = workbook.SheetNames[0];
  const sheet = xlsx.utils.json_to_sheet(data);
  workbook.Sheets[sheetName] = sheet;
  xlsx.writeFile(workbook, path.resolve(__dirname, '../../public/js/USUARIOS.xlsx'));
};

// Leer datos del archivo Excel cada 10 segundos
setInterval(readExcelData, 10000);

// Leer datos del archivo Excel al iniciar el servidor
readExcelData();

// Crear tabla de usuarios y solicitudes si no existen y agregar columnas faltantes
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS users (email TEXT, password TEXT, 'login_count' INTEGER, last_login TEXT, ip TEXT, full_name TEXT, role TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS requests (full_name TEXT, email TEXT, password TEXT, role TEXT)");
  db.run("ALTER TABLE users ADD COLUMN last_login TEXT", (err) => {
    if (err && err.code !== 'SQLITE_ERROR') {
      console.error('Error al agregar columna last_login:', err);
    }
  });
  db.run("ALTER TABLE users ADD COLUMN ip TEXT", (err) => {
    if (err && err.code !== 'SQLITE_ERROR') {
      console.error('Error al agregar columna ip:', err);
    }
  });
  db.run("ALTER TABLE users ADD COLUMN full_name TEXT", (err) => {
    if (err && err.code !== 'SQLITE_ERROR') {
      console.error('Error al agregar columna full_name:', err);
    }
  });
  db.run("ALTER TABLE users ADD COLUMN role TEXT", (err) => {
    if (err && err.code !== 'SQLITE_ERROR') {
      console.error('Error al agregar columna role:', err);
    }
  });
});

// Función para formatear la fecha y hora
const formatDateTime = (dateTime) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: true };
  return new Date(dateTime).toLocaleString('es-ES', options);
};

// Endpoint para iniciar sesión
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  console.log(`Attempting login with email: ${email} and password: ${password}`); // Log de depuración

  console.log(`Users from Excel: ${JSON.stringify(users)}`); // Log de depuración

  try {
    const user = users.find(u => u.correo === email && String(u.contraseña) === String(password));
    if (user) {
      console.log(`Usuario inicio sesion correctamente: ${user.nombre}`); // Log de depuración

      // Verificar si la sesión ya está establecida
      if (req.session.user && req.session.user.email === email) {
        console.log('Usuario ya inicio sesion.');
        return res.status(200).json({ full_name: user.nombre, acceso: user.acceso });
      }

      // Guardar información del usuario en la sesión
      req.session.user = {
        nombre: user.nombre,
        email: user.correo
      };

      // Actualizar la base de datos con la última vez que inició sesión y el conteo de veces que ha iniciado sesión
      const currentTime = new Date().toISOString();
      db.run("UPDATE users SET 'login_count' ='login_count' + 0, last_login = ? WHERE email = ?", [currentTime, email], (err) => {
        if (err) {
          console.error('Error al actualizar el usuario en la base de datos:', err);
        }
      });

      // Actualizar el archivo Excel con la última vez que inició sesión y el conteo de veces que ha iniciado sesión
      const excelUserIndex = users.findIndex(u => u.correo === email);
      if (excelUserIndex !== -1) {
        users[excelUserIndex]['login_count'] = (users[excelUserIndex]['login_count'] || 0) + 0.5;
        users[excelUserIndex].last_login = currentTime;
        writeExcelData(users);
      }

      return res.status(200).json({ full_name: user.nombre, acceso: user.acceso });
    } else {
      console.log('Login failed: Incorrect email or password'); // Log de depuración
      return res.status(400).json({ message: 'Correo o Contraseña Incorrecta Intente Nuevamente' });
    }
  } catch (error) {
    console.error('Error al buscar usuario:', error);
    return res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener los datos de los usuarios
app.get('/users', (req, res) => {
  db.all("SELECT email, password, 'login_count', last_login, ip, full_name, role FROM users", (err, rows) => {
    if (err) {
      console.error('Error al obtener usuarios:', err);
      return res.status(500).json({ error: err.message });
    }
    return res.status(200).json({ users: rows });
  });
});

// Endpoint para obtener las solicitudes de registro de usuario
app.get('/requests', (req, res) => {
  db.all("SELECT full_name, email, password, role FROM requests", (err, rows) => {
    if (err) {
      console.error('Error al obtener solicitudes de registro:', err);
      return res.status(500).json({ error: err.message });
    }
    return res.status(200).json({ requests: rows });
  });
});

// Endpoint para registrar una solicitud de usuario
app.post('/register', async (req, res) => {
  const { fullName, email, password, role } = req.body;
  db.run("INSERT INTO requests (full_name, email, password, role) VALUES (?, ?, ?, ?)", [fullName, email, password, role], (err) => {
    if (err) {
      console.error('Error al registrar solicitud de usuario:', err);
      return res.status(500).json({ error: err.message });
    }
    return res.status(201).json({ message: 'Usuario registrado exitosamente' });
  });
});

// Endpoint para registrar un nuevo usuario desde admin
app.post('/register-admin', (req, res) => {
  const { fullName, email, password, role } = req.body;
  db.run("INSERT INTO users (email, password, 'login_count', last_login, ip, full_name, role) VALUES (?, ?, 0, '', '', ?, ?)", [email, password, fullName, role], (err) => {
    if (err) {
      console.error('Error al registrar usuario:', err);
      return res.status(500).json({ error: err.message });
    }
    // Asignar el valor de acceso correspondiente en el archivo Excel
    let acceso;
    switch (role) {
      case '1':
        acceso = 1;
        break;
      case '2':
        acceso = 2;
        break;
      default:
        acceso = 2;
    }
    // Agregar usuario al archivo Excel
    users.push({ correo: email, contraseña: password, nombre: fullName, acceso: acceso, 'login_count': 0, last_login: '' });
    writeExcelData(users);
    return res.status(201).json({ message: 'Usuario agregado exitosamente' });
  });
});

// Endpoint para registrar un nuevo usuario desde solicitudes
app.post('/register-request', (req, res) => {
  const { fullName, email, password, role } = req.body;
  db.run("INSERT INTO users (email, password, 'login_count', last_login, ip, full_name, role) VALUES (?, ?, 0, '', '', ?, ?)", [email, password, fullName, role], (err) => {
    if (err) {
      console.error('Error al registrar usuario:', err);
      return res.status(500).json({ error: err.message });
    }
    // Eliminar la solicitud de registro
    db.run("DELETE FROM requests WHERE email = ?", [email], (err) => {
      if (err) {
        console.error('Error al eliminar solicitud de registro:', err);
        return res.status(500).json({ error: err.message });
      }
      return res.status(201).json({ message: 'Usuario registrado exitosamente' });
    });
  });
});

// Endpoint para denegar una solicitud de registro
app.delete('/delete-request/:email', (req, res) => {
  const { email } = req.params;
  db.run("DELETE FROM requests WHERE email = ?", [email], (err) => {
    if (err) {
      console.error('Error al eliminar solicitud de registro:', err);
      return res.status(500).json({ error: err.message });
    }
    return res.status(200).json({ message: 'Denegada la solicitud de registro de usuario' });
  });
});

// Endpoint para eliminar un usuario
app.delete('/delete/:email', (req, res) => {
  const { email } = req.params;
  db.run("DELETE FROM users WHERE email = ?", [email], (err) => {
    if (err) {
      console.error('Error al eliminar usuario:', err);
      return res.status(500).json({ error: err.message });
    }
    // Eliminar usuario del archivo Excel
    users = users.filter(user => user.correo !== email);
    writeExcelData(users);
    return res.status(200).json({ message: 'Usuario eliminado exitosamente' });
  });
});

// Endpoint para obtener los datos sintetizados de los usuarios
app.get('/synthesized-users', (req, res) => {
  const synthesizedUsers = users.map(user => ({
    nombre: user.nombre,
    correo: user.correo,
    contraseña: user.contraseña,
    acceso: user.acceso,
    'login_count': user['login_count'] || 0,
    last_login: user.last_login ? formatDateTime(user.last_login) : ''
  }));
  res.status(200).json(synthesizedUsers);
});

// Endpoint para obtener la información del usuario
app.get('/api/user-info', (req, res) => {
  if (req.session.user) {
    res.status(200).json(req.session.user);
  } else {
    res.status(401).json({ message: 'Usuario no autenticado' });
  }
});

// Ruta para manejar 404
app.use((req, res) => {
  console.log(`404 Not Found: ${req.method} ${req.url}`);
  res.status(404).send('404 Not Found');
});

// Endpoint para descargar usuarios en formato Excel
app.get('/download-users-excel', (req, res) => {
  db.all("SELECT full_name, email, password, 'login_count', last_login FROM users", (err, rows) => {
    if (err) {
      console.error('Error al obtener usuarios:', err);
      return res.status(500).json({ error: err.message });
    }

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(rows);
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Usuarios');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Disposition', 'attachment; filename=usuarios.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  });
});

// Endpoint para descargar usuarios en formato TXT
app.get('/download-users-txt', (req, res) => {
  db.all("SELECT full_name AS Nombre, email AS Correo, password AS Contraseña, 'login_count' AS 'N° Veces Incio Sesion', last_login AS 'Último Inicio de Sesión' FROM users", (err, rows) => {
    if (err) {
      console.error('Error al obtener usuarios:', err);
      return res.status(500).json({ error: err.message });
    }

    // Formatear la fecha y hora en las filas
    rows.forEach(row => {
      if (row['Último Inicio de Sesión']) {
        row['Último Inicio de Sesión'] = formatDateTime(row['Último Inicio de Sesión']);
      }
    });

    // Convertir los datos a formato de texto
    let txtData = 'Nombre\tCorreo\tContraseña\tN° Veces Incio Sesion\tÚltimo Inicio de Sesión\n';
    rows.forEach(row => {
      txtData += `${row.Nombre}\t${row.Correo}\t${row.Contraseña}\t${row['N° Veces Incio Sesion']}\t${row['Último Inicio de Sesión']}\n`;
    });

    res.setHeader('Content-Disposition', 'attachment; filename=usuarios.txt');
    res.setHeader('Content-Type', 'text/plain');
    res.send(txtData);
  });
});

// Programar una tarea para reiniciar el contador de inicio de sesión el primer día de cada mes a la medianoche
cron.schedule('0 0 1 * *', () => {
  console.log('Reiniciando el contador de inicio de sesión para todos los usuarios');
  db.run("UPDATE users SET 'login_count' = 0", (err) => {
    if (err) {
      console.error('Error al reiniciar el contador de inicio de sesión:', err);
    } else {
      console.log('Contador de inicio de sesión reiniciado exitosamente');
      // Actualizar el archivo Excel
      users.forEach(user => {
        user['login_count'] = 0;
      });
      writeExcelData(users);
    }
  });
});

const PORT = process.env.PORT || 3001; // Cambiar el puerto a 3001
const HOST = '0.0.0.0'; // Escuchar en todas las interfaces de red
app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
