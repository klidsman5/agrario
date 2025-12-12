import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './Layout'; // Usamos el nuevo Layout
import { Calendar } from 'lucide-react';

function Historial() {
  const [ventas, setVentas] = useState([]);

  useEffect(() => {
    const cargarHistorial = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get('http://localhost:3000/ventas-historial', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setVentas(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    cargarHistorial();
  }, []);

  return (
    <Layout>
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Calendar className="text-emerald-600" /> Historial de Ventas
      </h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50 text-gray-700 uppercase text-xs font-bold">
            <tr>
              <th className="py-4 px-6 text-left">Fecha</th>
              <th className="py-4 px-6 text-left">Cliente</th>
              <th className="py-4 px-6 text-left">Producto</th>
              <th className="py-4 px-6 text-right">Cant. (Kg)</th>
              <th className="py-4 px-6 text-right">Total (S/)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ventas.map((v) => (
              <tr key={v.id_venta + v.producto} className="hover:bg-gray-50">
                <td className="py-4 px-6 text-gray-600">
                  {new Date(v.fecha_venta).toLocaleDateString()}
                </td>
                <td className="py-4 px-6 font-medium text-gray-800">{v.cliente}</td>
                <td className="py-4 px-6 text-emerald-600 font-bold">{v.producto}</td>
                <td className="py-4 px-6 text-right">{v.cantidad_kg}</td>
                <td className="py-4 px-6 text-right font-bold">S/ {v.subtotal}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {ventas.length === 0 && (
            <p className="p-10 text-center text-gray-400">No hay ventas registradas aún.</p>
        )}
      </div>
    </Layout>
  );
}

export default Historial;