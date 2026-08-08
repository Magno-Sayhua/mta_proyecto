import { useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
}

export default function App() {
  const [users, setUsers] = useState<User[]>([]);

  // Auth State
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [userName, setUserName] = useState<string | null>(localStorage.getItem('userName'));
  const [userRole, setUserRole] = useState<string | null>(localStorage.getItem('role'));

  // UI State
  const [showLoginForm, setShowLoginForm] = useState(false);

  // Inputs de Registro
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Inputs de Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Estado para Edición
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');

  // Cargar Usuarios
  const fetchUsers = () => {
    fetch('http://localhost:4000/api/users')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setUsers(data);
      })
      .catch((error) => console.error('Error al obtener usuarios:', error));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- HANDLERS DE AUTH ---
  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const res = await fetch('http://localhost:4000/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('userName', data.name);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userId', data.id); // <-- GUARDAMOS EL ID

      setToken(data.token);
      setUserName(data.name);
      setUserRole(data.role);

      setLoginEmail('');
      setLoginPassword('');
      setShowLoginForm(false);
    } else {
      alert(data.error || 'Error al iniciar sesión');
    }
  } catch (error) {
    console.error('Error en login:', error);
  }
};

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('role');

    setToken(null);
    setUserName(null);
    setUserRole(null);
    setShowLoginForm(false);
  };

  // --- HANDLER REGISTRAR USUARIO (Solo Admin) ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:4000/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setRegName('');
        setRegEmail('');
        setRegPassword('');
        fetchUsers();
      } else {
        alert(data.error || 'Error al registrar usuario');
        if (res.status === 401 || res.status === 403) handleLogout();
      }
    } catch (error) {
      console.error('Error al registrar:', error);
    }
  };

  // --- HANDLERS DE EDICIÓN ---
  const handleStartEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPassword('');
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditName('');
    setEditEmail('');
    setEditPassword('');
  };

  const handleSaveEdit = async (id: number) => {
  try {
    const res = await fetch(`http://localhost:4000/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      // Enviamos la contraseña opcional en el body
    body: JSON.stringify({
    name: editName,
    email: editEmail,
    password: editPassword,
     }),
    });

    if (res.ok) {
      setEditingUserId(null);
      setEditPassword('');

      if (id === Number(localStorage.getItem('userId'))) {
        localStorage.setItem('userName', editName);
        setUserName(editName);
      }

      fetchUsers();
    } else {
      const errorData = await res.json();
      alert(errorData.error || 'Error al actualizar usuario');
    }
  } catch (error) {
    console.error('Error en edición:', error);
  }
  };

  // --- HANDLER DE ELIMINAR ---
  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar este usuario?')) return;
    try {
      const res = await fetch(`http://localhost:4000/api/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        fetchUsers();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Error al eliminar usuario');
        if (res.status === 401 || res.status === 403) handleLogout();
      }
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  };

  return (
    <div style={{ background: '#13131d', color: '#fff', minHeight: '100vh', padding: '2rem', position: 'relative' }}>
      
      {/* BARRA SUPERIOR EXTREMO DERECHO */}
      <div
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {token ? (
          <>
            <span
              style={{
                background: userRole === 'admin' ? '#a7f3d0' : '#e0e7ff',
                color: userRole === 'admin' ? '#065f46' : '#3730a3',
                padding: '6px 12px',
                borderRadius: '20px',
                fontWeight: 'bold',
                fontSize: '0.85rem',
              }}
            >
              🟢 {userRole === 'admin' ? 'Modo Administrador' : 'Usuario'}
            </span>
            <span style={{ fontWeight: '600', color: '#cbd5e1', fontSize: '0.95rem' }}>
              👤 {userName}
            </span>
            <button
              onClick={handleLogout}
              style={{
                background: '#f87171',
                color: '#fff',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '0.85rem',
              }}
            >
              Cerrar Sesión
            </button>
          </>
        ) : (
          <button
            onClick={() => setShowLoginForm(!showLoginForm)}
            style={{
              background: '#818cf8',
              color: '#fff',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.9rem',
            }}
          >
            {showLoginForm ? 'Cancelar' : 'Iniciar Sesión'}
          </button>
        )}
      </div>
      <br></br>

      <header style={{ maxWidth: '800px', margin: '2rem auto 2rem auto' }}>
        <h1 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '1.5rem' }}>
          Gestión de Usuarios
        </h1>
      </header>

      <main style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* FORMULARIO DE LOGIN */}
        {!token && showLoginForm && (
          <div
            style={{
              background: '#1c1c2b',
              padding: '2rem',
              borderRadius: '12px',
              marginBottom: '2rem',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
            }}
          >
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Iniciar Sesión</h2>
            <form
              onSubmit={handleLogin}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px', margin: '0 auto' }}
            >
              <input
                type="email"
                placeholder="Correo electrónico"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                style={{
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                }}
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                style={{
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '10px',
                  borderRadius: '6px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  marginTop: '0.5rem',
                }}
              >
                Ingresar
              </button>
            </form>
          </div>
        )}

        {/* REGISTRO DE USUARIO (SOLO VISIBLE PARA ADMINS) */}
        {token && userRole === 'admin' && (
          <div
            style={{
              background: '#1c1c2b',
              padding: '1.5rem',
              borderRadius: '12px',
              marginBottom: '2rem',
            }}
          >
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '1.25rem' }}>
              Registrar Nuevo Usuario
            </h2>
            <form
              onSubmit={handleRegister}
              style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                placeholder="Nombre"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                required
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                  flex: '1',
                  minWidth: '150px',
                }}
              />
              <input
                type="email"
                placeholder="Email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                  flex: '1',
                  minWidth: '180px',
                }}
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                  flex: '1',
                  minWidth: '150px',
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#86efac',
                  color: '#064e3b',
                  border: 'none',
                  padding: '8px 20px',
                  borderRadius: '6px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Guardar
              </button>
            </form>
          </div>
        )}

        {/* TABLA DE USUARIOS */}
        <div style={{ background: '#1c1c2b', borderRadius: '12px', padding: '0.4rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Lista de Usuarios</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {/* Encabezado de la tabla */}
<thead>
  <tr style={{ borderBottom: '1px solid #334155', textAlign: 'center' }}>
    <th style={{ padding: '10px' }}>ID</th>
    <th style={{ padding: '10px' }}>Nombre</th>
    <th style={{ padding: '10px' }}>Email</th>
    {/* Mostramos la columna 'Acciones' si hay usuario con sesión iniciada */}
    {token && <th style={{ padding: '10px' }}>Acciones</th>}
  </tr>
</thead>
<tbody>
  {users.map((u) => {
    // Verificamos si este elemento de la fila le pertenece al usuario logueado
    // Necesitamos tener guardado 'userId' en el estado o compararlo
    const isSelf = u.id === Number(localStorage.getItem('userId'));
    // Espacio entra las filas de las tablas
    return (
      <tr key={u.id} style={{ borderBottom: '1px solid #1e293b', textAlign: 'center' }}>
        <td style={{ padding: '18px 10px' }}>{u.id}</td> 

        {editingUserId === u.id ? (
  <>
    {/* Campo Nombre */}
    <td style={{ padding: '12px 10px' }}>
      <input
        type="text"
        value={editName}
        onChange={(e) => setEditName(e.target.value)}
        style={{ padding: '6px 10px', borderRadius: '4px', background: '#0f172a', color: '#ffffff' }}
      />
    </td>

    {/* Campo Email */}
    <td style={{ padding: '12px 10px' }}>
      <input
        type="email"
        value={editEmail}
        onChange={(e) => setEditEmail(e.target.value)}
        style={{ padding: '6px 10px', borderRadius: '4px', background: '#0f172a', color: '#fff' }}
      />
    </td>

    {/* Campo Contraseña (Opcional) */}
    <td style={{ padding: '12px 10px' }}>
      <input
        type="password"
        placeholder="Nueva clave (opcional)"
        value={editPassword}
        onChange={(e) => setEditPassword(e.target.value)}
        style={{ padding: '6px 10px', borderRadius: '4px', background: '#0f172a', color: '#fff' }}
      />
    </td>

    {/* Botones de Acción */}
    <td style={{ padding: '20px 15px' }}>
      <button onClick={() => handleSaveEdit(u.id)} style={{ background: '#22c55e', color: '#fff', padding: '5px 12px' , borderRadius: '5px', marginRight: '6px' }}>
        Guardar
      </button>
      <button onClick={handleCancelEdit} style={{ background: '#64748b', color: '#fff', padding: '5px 10px', marginTop: '7px' , borderRadius: '5px', marginRight: '6px' }}>
        Cancelar
      </button>
    </td>
  </>
) : (
          <>
            <td style={{ padding: '12px 10px' }}>{u.name}</td>
            <td style={{ padding: '12px 10px' }}>{u.email}</td>

            {/* SECCIÓN DE ACCIONES */}
            {token && (
              <td style={{ padding: '12px 10px' }}>
                {/* Puede editar si es Admin O si es su propia fila */}
                {(userRole === 'admin' || isSelf) && (
                  <button
                    onClick={() => handleStartEdit(u)}
                    style={{
                      background: '#f59e0b',
                      color: '#fff',
                      border: 'none',
                      padding: '5px 10px',
                      borderRadius: '4px',
                      marginRight: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    Editar
                  </button>
                )}

                {/* SOLO EL ADMIN PUEDE ELIMINAR */}
                {userRole === 'admin' && (
                  <button
                    onClick={() => handleDelete(u.id)}
                    style={{
                      background: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      padding: '5px 10px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Eliminar
                  </button>
                )}
              </td>
            )}
          </>
        )}
      </tr>
    );
  })}
</tbody>
          </table>
        </div>
      </main>
    </div>
  );
}