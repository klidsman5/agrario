import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from './Layout'; 
import { ShoppingCart, User, Package, DollarSign, Calculator, CheckCircle, UserPlus } from 'lucide-react';

function Ventas() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  
  const [clienteSeleccionado, setClienteSeleccionado] = useState('');
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [precio, setPrecio] = useState('');

  const navigate = useNavigate();

  // 1. Cargar las listas
  useEffect(() => {
    const cargarDatos = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/');

      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const resClientes = await axios.get('http://localhost:3000/clientes', config);
        const resInventario = await axios.get('http://localhost:3000/inventario', config);

        setClientes(resClientes.data);
        setProductos(resInventario.data);
      } catch (error) {
        console.error("Error cargando datos:", error);
      }
    };
    cargarDatos();
  }, [navigate]);

  // 2. Enviar la Venta
  const procesarVenta = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
        const bodyVenta = {
            id_cliente: clienteSeleccionado,
            items: [
                {
                    id_cultivo: productoSeleccionado, 
                    cantidad: parseFloat(cantidad),
                    precio: parseFloat(precio)
                }
            ]
        };

        await axios.post('http://localhost:3000/ventas', bodyVenta, {
            headers: { Authorization: `Bearer ${token}` }
        });

        alert('✅ ¡Venta registrada con éxito!');
        navigate('/historial'); // Te llevamos al historial

    } catch (error) {
        console.error(error);
        alert('Error: ' + (error.response?.data?.error || 'Falló la venta'));
    }
  };

  return (
    <Layout>
      {/* ENCABEZADO */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <ShoppingCart className="text-emerald-600" /> Caja / Nueva Venta
        </h1>
        <p className="text-gray-500">Registra la salida de productos y facturación</p>
      </div>

      {/* FORMULARIO TIPO TARJETA */}
      <div className="flex justify-center">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 w-full max-w-3xl">
          
          <form onSubmit={procesarVenta} className="space-y-6">
            
            {/* SECCIÓN 1: DATOS GENERALES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Cliente (CON ATAJO DE CREACIÓN) */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="font-bold text-gray-700 flex items-center gap-2">
                            <User size={18} className="text-emerald-600"/> Cliente
                        </label>
                        {/* ENLACE PARA CREAR CLIENTE NUEVO */}
                        <button 
                            type="button"
                            onClick={() => navigate('/nuevo-cliente')}
                            className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold hover:underline bg-blue-50 px-2 py-1 rounded transition"
                        >
                            <UserPlus size={12}/> Nuevo Cliente
                        </button>
                    </div>
                    
                    <select 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-gray-50"
                        value={clienteSeleccionado}
                        onChange={(e) => setClienteSeleccionado(e.target.value)}
                        required
                    >
                        <option value="">-- Selecciona el Cliente --</option>
                        {clientes.map(c => (
                            <option key={c.id_cliente} value={c.id_cliente}>
                                {c.nombre_razon_social}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Producto */}
                <div>
                    <label className="block font-bold text-gray-700 mb-2 flex items-center gap-2">
                        <Package size={18} className="text-emerald-600"/> Producto (Stock)
                    </label>
                    <select 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-gray-50"
                        value={productoSeleccionado}
                        onChange={(e) => setProductoSeleccionado(e.target.value)}
                        required
                    >
                        <option value="">-- Selecciona del Inventario --</option>
                        {productos.map(p => (
                            <option key={p.id_inventario} value={p.id_inventario}> 
                                {p.nombre} ({p.variedad}) - Disp: {p.stock_kg} kg
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* SECCIÓN 2: DETALLES ECONÓMICOS */}
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Cantidad */}
                <div>
                    <label className="block font-bold text-gray-700 mb-2 flex items-center gap-2">
                        <Calculator size={18} className="text-orange-500"/> Cantidad (Kg)
                    </label>
                    <input 
                        type="number" 
                        placeholder="0.00"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                        value={cantidad} 
                        onChange={(e) => setCantidad(e.target.value)} 
                        required 
                    />
                </div>

                {/* Precio */}
                <div>
                    <label className="block font-bold text-gray-700 mb-2 flex items-center gap-2">
                        <DollarSign size={18} className="text-green-600"/> Precio Unitario (S/)
                    </label>
                    <input 
                        type="number" 
                        placeholder="0.00"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        value={precio} 
                        onChange={(e) => setPrecio(e.target.value)} 
                        required 
                    />
                </div>
            </div>
            
            {/* TOTAL ESTIMADO */}
            {cantidad && precio && (
                <div className="flex justify-end items-center gap-2 text-xl font-bold text-gray-800">
                    <span>Total a Cobrar:</span>
                    <span className="text-emerald-600">S/ {(cantidad * precio).toFixed(2)}</span>
                </div>
            )}

            <hr className="border-gray-100" />

            {/* BOTONES */}
            <div className="flex gap-4">
                <button 
                    type="button" 
                    onClick={() => navigate('/dashboard')} 
                    className="w-1/3 py-3 border border-gray-300 rounded-lg text-gray-600 font-bold hover:bg-gray-50 transition"
                >
                    Cancelar
                </button>
                <button 
                    type="submit" 
                    className="w-2/3 bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition flex justify-center items-center gap-2 shadow-lg hover:shadow-xl"
                >
                    <CheckCircle size={20} /> FINALIZAR VENTA
                </button>
            </div>

          </form>
        </div>
      </div>
    </Layout>
  );
}

export default Ventas;