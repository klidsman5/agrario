import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); // Evita que la página se recargue
    setError('');

    try {
      // 1. Enviamos los datos a tu servidor Node.js
      const respuesta = await axios.post('http://localhost:3000/login', {
        username: username,
        password: password
      });

      // 2. Si es correcto, guardamos el TOKEN en la memoria del navegador
      localStorage.setItem('token', respuesta.data.token);
      localStorage.setItem('rol', respuesta.data.rol);
      localStorage.setItem('usuario', username);

      // 3. Redirigimos al panel principal (Dashboard)
      alert('¡Bienvenido ' + username + '!');
      navigate('/dashboard'); 

    } catch (err) {
      // Si falla (contraseña mal), mostramos error
      setError('Usuario o contraseña incorrectos');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-green-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-96">
        <h2 className="text-3xl font-bold text-green-700 text-center mb-6">Inicia Sesión 🚜</h2>
        
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-gray-700">Usuario</label>
            <input 
              type="text" 
              className="w-full p-2 border border-gray-300 rounded mt-1 focus:ring-2 focus:ring-green-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: admin"
            />
          </div>
          <div>
            <label className="block text-gray-700">Contraseña</label>
            <input 
              type="password" 
              className="w-full p-2 border border-gray-300 rounded mt-1 focus:ring-2 focus:ring-green-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition font-bold"
          >
            INGRESAR
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;