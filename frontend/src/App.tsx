import { useState, useEffect, type FormEvent } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}
// Movemos API_URL fuera del componente para que no sea una dependencia reactiva
const API_URL = 'http://localhost:4000/api/users';

function App() {
  const [users, setUsers] = useState<User[]>([]);

  // Campos para Registro / Crear Usuario
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Campos para Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Estado para guardar el token JWT y el rol
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState<string | null>(localStorage.getItem('role'));

 // Cargar usuarios al montar el componente
  useEffect(() => {
    const getUsers = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        if (Array.isArray(data)) {
          setUsers(data);
        }
      } catch (error) {
        console.error('Error al obtener usuarios:', error);
      }
    };

    getUsers();
  }, []);

  // Función para recargar la lista cuando registras o eliminas
  const fetchUsers = () => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setUsers(data);
      })
      .catch((error) => console.error('Error:', error));
  };
  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        alert('Usuario registrado exitosamente');
        setName('');
        setEmail('');
        setPassword('');
        fetchUsers();
      } else {
        alert('Error al registrar usuario');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Handler para Iniciar Sesión (Login)
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('¡Inicio de sesión exitoso!');
        setToken(data.token);
        localStorage.setItem('token', data.token);

        // Guardamos el rol en el estado y localStorage
        setUserRole(data.role);
        localStorage.setItem('role', data.role);

        setLoginEmail('');
        setLoginPassword('');
      } else {
        alert(data.error || 'Credenciales incorrectas');
      }
    } catch (error) {
      console.error('Error en el login:', error);
    }
  };

  // Cerrar Sesión
  const handleLogout = () => {
    setToken(null);
    setUserRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    alert('Sesión cerrada');
  };

  // Handler para Eliminar Usuario (requiere Token)
  const handleDelete = async (id: number) => {
    if (!token) {
      alert('Debes iniciar sesión para poder eliminar usuarios.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`, // Enviamos el JWT
        },
      });

      if (res.ok) {
        alert('Usuario eliminado');
        fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || 'No tienes autorización para realizar esta acción');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Gestión de Usuarios (CRUD + Auth)</h2>

      {/* Sección de Autenticación / Login */}
      <div style={{ marginBottom: '30px', padding: '15px', border: '1px solid #444', borderRadius: '8px' }}>
        {token ? (
          <div>
            <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>
              🟢 Sesión Activa ({userRole === 'admin' ? 'Modo Administrador' : 'Modo Usuario'})
            </span>
            <button onClick={handleLogout} style={{ marginLeft: '15px' }}>
              Cerrar Sesión
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin}>
            <h3>Iniciar Sesión</h3>
            <input
              type="email"
              placeholder="Email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              style={{ marginLeft: '10px' }}
            />
            <button type="submit" style={{ marginLeft: '10px' }}>
              Ingresar
            </button>
          </form>
        )}
      </div>

      {/* Formulario para Registrar Nuevo Usuario */}
      <form onSubmit={handleRegister} style={{ marginBottom: '30px' }}>
        <h3>Registrar Usuario</h3>
        <input
          type="text"
          placeholder="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ marginLeft: '10px' }}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ marginLeft: '10px' }}
        />
        <button type="submit" style={{ marginLeft: '10px' }}>
          Guardar
        </button>
      </form>

      {/* Tabla de Usuarios */}
      <h3>Lista de Usuarios</h3>
      <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
  <tr>
    <th>ID</th>
    <th>Nombre</th>
    <th>Email</th>
    {/* Solo mostramos la cabecera Acciones si es ADMIN */}
    {userRole === 'admin' && <th>Acciones</th>}
  </tr>
</thead>
        <tbody>
  {users.map((u) => (
    <tr key={u.id}>
      <td>{u.id}</td>
      <td>{u.name}</td>
      <td>{u.email}</td>
      {/* Solo mostramos el botón Eliminar si es ADMIN */}
      {userRole === 'admin' && (
        <td>
          <button onClick={() => handleDelete(u.id)}>Eliminar</button>
        </td>
      )}
    </tr>
  ))}
</tbody>
      </table>
    </div>
  );
}

export default App;