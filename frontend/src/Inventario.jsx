import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from './Layout'; // <--- IMPORTANTE: Usamos el nuevo diseño
import { Plus, Edit, Trash2, Package } from 'lucide-react'; // Iconos modernos

function Inventario() {
  const [productos, setProductos] = useState([]);
  const navigate = useNavigate();

  // Función para cargar datos
  const obtenerInventario = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/');

    try {
      const respuesta = await axios.get('http://localhost:3000/inventario', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProductos(respuesta.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    obtenerInventario();
  }, []);

  // Función Eliminar
  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de ELIMINAR ${nombre}?`)) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/inventario/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('🗑️ Producto eliminado');
      obtenerInventario();
    } catch (error) {
      alert('Error al eliminar');
    }
  };

  // Función Editar
  const handleEditar = async (id, nombre, stockActual) => {
    const nuevoStock = prompt(`Nuevo stock para ${nombre}:`, stockActual);
    if (nuevoStock === null || nuevoStock === "") return;

    const token = localStorage.getItem('token');
    try {
      await axios.put(`http://localhost:3000/inventario/${id}`, 
        { nuevo_stock: nuevoStock },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Stock actualizado');
      obtenerInventario();
    } catch (error) {
      alert('Error al actualizar');
    }
  };

  return (
    <Layout> {/* <--- ESTO ES LO QUE HACE LA MAGIA DEL DISEÑO */}
      
      {/* ENCABEZADO */}
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Package className="text-emerald-600" /> Inventario
            </h1>
            <p className="text-gray-500">Gestiona tus productos y existencias</p>
        </div>
        
        {/* BOTÓN NUEVO CULTIVO (Verde y bonito) */}
        <button 
          onClick={() => navigate('/nuevo-producto')}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition flex items-center gap-2 shadow-lg"
        >
          <Plus size={20} /> Nuevo Cultivo
        </button>
      </div>

      {/* TABLA ELEGANTE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Producto</th>
              <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Variedad</th>
              <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Stock</th>
              <th className="py-4 px-6 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {productos.map((prod) => (
              <tr key={prod.id_inventario} className="hover:bg-gray-50 transition">
                <td className="py-4 px-6 font-medium text-gray-900">{prod.nombre}</td>
                <td className="py-4 px-6 text-gray-600">{prod.variedad}</td>
                
                <td className="py-4 px-6">
                  {/* Etiqueta de color inteligente */}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    prod.stock_kg < 50 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {prod.stock_kg} kg
                  </span>
                </td>
                
                <td className="py-4 px-6 flex justify-center gap-3">
                  <button 
                    onClick={() => handleEditar(prod.id_inventario, prod.nombre, prod.stock_kg)}
                    className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded transition"
                    title="Editar Stock"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => handleEliminar(prod.id_inventario, prod.nombre)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {productos.length === 0 && (
          <div className="text-center p-10">
            <p className="text-gray-400 mb-4">No hay productos en inventario.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Inventario;