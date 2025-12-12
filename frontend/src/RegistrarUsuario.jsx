import { useState } from 'react';
import axios from 'axios';
import Layout from './Layout'; // Importante para que salga el menú verde
import { UserPlus, Lock, Shield, User } from 'lucide-react';

function RegistrarUsuario() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('VENDEDOR');

  const handleRegister = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post('http://localhost:3000/register', 
        { username, password, rol },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Usuario creado correctamente');
      setUsername(''); 
      setPassword(''); 
    } catch (error) {
      console.error(error);
      alert('Error: ' + (error.response?.data?.message || 'Fallo al crear usuario. Verifica que seas ADMIN.'));
    }
  };

  return (
    <Layout>
      <div className="flex justify-center items-center h-full pt-10">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-200">
          
          <div className="text-center mb-6">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                <UserPlus size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Crear Nuevo Usuario</h2>
            <p className="text-gray-500 text-sm">Registra un nuevo miembro del equipo</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Usuario */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre de Usuario</label>
                <div className="relative">
                    <User className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={e=>setUsername(e.target.value)} 
                        className="w-full pl-10 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" 
                        placeholder="Ej: vendedor1"
                        required 
                    />
                </div>
            </div>

            {/* Contraseña */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Contraseña</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={e=>setPassword(e.target.value)} 
                        className="w-full pl-10 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" 
                        placeholder="••••••"
                        required 
                    />
                </div>
            </div>

            {/* Rol */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Rol / Permisos</label>
                <div className="relative">
                    <Shield className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                    <select 
                        value={rol} 
                        onChange={e=>setRol(e.target.value)} 
                        className="w-full pl-10 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    >
                        <option value="VENDEDOR">Vendedor (Solo Ventas)</option>
                        <option value="ALMACENERO">Almacenero (Inventario)</option>
                        <option value="ADMIN">Administrador (Todo)</option>
                    </select>
                </div>
            </div>

            <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded font-bold hover:bg-emerald-700 transition shadow-md mt-4">
                REGISTRAR USUARIO
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
export default RegistrarUsuario;