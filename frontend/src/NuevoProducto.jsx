import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function NuevoProducto() {
  const [nombre, setNombre] = useState('');
  const [variedad, setVariedad] = useState('');
  const [stock, setStock] = useState(''); // Estado para los kilos
  const navigate = useNavigate();

  const guardarProducto = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      // AQUÍ ESTÁ EL CAMBIO IMPORTANTE: Enviamos stock_inicial
      await axios.post('http://localhost:3000/cultivos', 
        { 
            nombre, 
            variedad, 
            stock_inicial: stock 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('✅ Producto creado con stock inicial');
      navigate('/inventario'); 
    } catch (error) {
      alert('Error al guardar. Revisa la consola.');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-10 flex justify-center items-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-green-700 mb-6 text-center">🌱 Nuevo Cultivo</h2>
        
        <form onSubmit={guardarProducto} className="space-y-4">
          
          {/* Nombre */}
          <div>
            <label className="block font-bold text-gray-700">Nombre</label>
            <input 
              type="text" 
              placeholder="Ej: Camote"
              className="w-full p-2 border rounded"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          {/* Variedad */}
          <div>
            <label className="block font-bold text-gray-700">Variedad</label>
            <input 
              type="text" 
              placeholder="Ej: Morado"
              className="w-full p-2 border rounded"
              value={variedad}
              onChange={(e) => setVariedad(e.target.value)}
            />
          </div>

          {/* STOCK INICIAL (ESTO FALTABA) */}
          <div className="bg-green-50 p-3 rounded border border-green-200">
            <label className="block font-bold text-green-800">Stock Inicial (Kg)</label>
            <input 
              type="number" 
              placeholder="0.00"
              className="w-full p-2 border rounded mt-1 bg-white"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
            <p className="text-xs text-green-600 mt-1">Se creará el inventario automáticamente.</p>
          </div>

          {/* Botones */}
          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 shadow">
            GUARDAR Y CREAR
          </button>
          
          <button type="button" onClick={() => navigate('/dashboard')} className="w-full text-gray-500 mt-2 text-sm hover:underline">
            Cancelar
          </button>

        </form>
      </div>
    </div>
  );
}

export default NuevoProducto;