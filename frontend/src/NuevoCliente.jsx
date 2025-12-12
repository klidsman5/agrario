import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { UserPlus, Store, Phone, User } from 'lucide-react';

function NuevoCliente() {
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('Mercado Local'); // Valor por defecto
  const [telefono, setTelefono] = useState('');
  const navigate = useNavigate();

  const guardarCliente = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await axios.post('http://localhost:3000/clientes', 
        { 
            nombre_razon_social: nombre, 
            tipo_cliente: tipo, 
            telefono: telefono 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('✅ Cliente registrado correctamente');
      navigate('/ventas'); // Nos devuelve a Ventas para que podamos venderle de inmediato
    } catch (error) {
      alert('Error al guardar cliente');
      console.error(error);
    }
  };

  return (
    <Layout>
      <div className="flex justify-center items-center h-full">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-200">
          
          <div className="text-center mb-8">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                <UserPlus size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Registrar Cliente</h2>
            <p className="text-gray-500 text-sm">Agrega un nuevo comprador a la base de datos</p>
          </div>
          
          <form onSubmit={guardarCliente} className="space-y-5">
            
            {/* Nombre / Razón Social */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Nombre o Razón Social</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User size={18} />
                </div>
                <input 
                  type="text" 
                  placeholder="Ej: Restaurante Doña Pancha"
                  className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Tipo de Cliente */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Tipo de Cliente</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Store size={18} />
                </div>
                <select 
                  className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                >
                    <option value="Mercado Local">Mercado Local</option>
                    <option value="Restaurante">Restaurante</option>
                    <option value="Intermediario">Intermediario</option>
                    <option value="Supermercado">Supermercado</option>
                    <option value="Consumidor Final">Consumidor Final</option>
                </select>
              </div>
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Teléfono / Celular</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Phone size={18} />
                </div>
                <input 
                  type="text" 
                  placeholder="Ej: 999 888 777"
                  className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </div>
            </div>

            {/* Botones */}
            <div className="pt-4 space-y-3">
                <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-bold hover:bg-emerald-700 transition shadow-md">
                    GUARDAR CLIENTE
                </button>
                
                <button 
                    type="button" 
                    onClick={() => navigate('/ventas')} 
                    className="w-full text-gray-500 text-sm hover:text-gray-700 font-medium"
                >
                    Cancelar y volver a Ventas
                </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default NuevoCliente;