import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './Layout';
import { ShieldAlert, Search, Database, ArrowRight } from 'lucide-react';

function Auditoria() {
  const [logs, setLogs] = useState([]);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    const cargarAuditoria = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get('http://localhost:3000/auditoria', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    cargarAuditoria();
  }, []);

  // Filtrado
  const logsFiltrados = logs.filter(log => 
    log.tabla_afectada?.toLowerCase().includes(busqueda.toLowerCase()) ||
    log.accion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  // --- FUNCIÓN PARA LEER TU JSON ---
  const interpretarCambio = (log) => {
    const { accion, datos_anteriores, datos_nuevos } = log;

    if (accion === 'INSERT') {
        return (
            <span className="text-blue-600">
                Nuevo registro: <strong>{datos_nuevos.nombre}</strong> (Stock: {datos_nuevos.stock_kg})
            </span>
        );
    }
    
    if (accion === 'DELETE') {
        return (
            <span className="text-red-600">
                Eliminó: <strong>{datos_anteriores.nombre}</strong>
            </span>
        );
    }

    if (accion === 'UPDATE') {
        // Intentamos comparar el stock
        const stockAntes = datos_anteriores.stock_kg;
        const stockDespues = datos_nuevos.stock_kg;

        if (stockAntes !== stockDespues) {
            return (
                <div className="flex items-center gap-2">
                    <span className="text-gray-500">Stock:</span>
                    <span className="font-bold text-red-500">{stockAntes}</span>
                    <ArrowRight size={14} className="text-gray-400"/>
                    <span className="font-bold text-green-600">{stockDespues}</span>
                </div>
            );
        }
        return <span className="text-gray-500">Actualizó datos del producto</span>;
    }

    return <span className="text-gray-400">-</span>;
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <ShieldAlert className="text-emerald-600" /> Auditoría de Datos
        </h1>
        <p className="text-gray-500">Historial técnico de cambios en la base de datos (Triggers)</p>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center gap-3">
        <Search className="text-gray-400" />
        <input 
            type="text" 
            placeholder="Buscar por acción o tabla..." 
            className="w-full outline-none text-gray-700"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-800 text-white uppercase text-xs font-bold">
            <tr>
              <th className="py-4 px-6 text-left">Fecha</th>
              <th className="py-4 px-6 text-left">Tabla</th>
              <th className="py-4 px-6 text-center">Acción</th>
              <th className="py-4 px-6 text-left">Usuario DB</th>
              <th className="py-4 px-6 text-left">Detalle del Cambio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logsFiltrados.map((log) => (
              <tr key={log.id_auditoria} className="hover:bg-gray-50 text-sm">
                
                <td className="py-4 px-6 text-gray-500 whitespace-nowrap">
                  {new Date(log.fecha_hora).toLocaleString()}
                </td>

                <td className="py-4 px-6 font-mono text-emerald-700 font-bold">
                    {log.tabla_afectada}
                </td>
                
                <td className="py-4 px-6 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    log.accion === 'INSERT' ? 'bg-blue-100 text-blue-700' :
                    log.accion === 'UPDATE' ? 'bg-orange-100 text-orange-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {log.accion}
                  </span>
                </td>

                <td className="py-4 px-6 text-gray-600 flex items-center gap-2">
                    <Database size={14} className="text-gray-400"/>
                    {log.usuario_db} 
                </td>

                <td className="py-4 px-6">
                    {interpretarCambio(log)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {logsFiltrados.length === 0 && (
          <p className="p-8 text-center text-gray-400">
            No hay registros. Intenta editar un producto en el inventario.
          </p>
        )}
      </div>
    </Layout>
  );
}

export default Auditoria;