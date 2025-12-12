import Layout from './Layout';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Package, AlertTriangle, ArrowRight } from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();

  // En un futuro, estos números vendrán del backend. Por ahora son estáticos para el diseño.
  const stats = [
    { title: 'Ventas del Mes', value: 'S/ 1,250', icon: TrendingUp, color: 'bg-blue-500' },
    { title: 'Productos en Stock', value: '15', icon: Package, color: 'bg-emerald-500' },
    { title: 'Stock Bajo', value: '2', icon: AlertTriangle, color: 'bg-orange-500' },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Panel de Control</h2>
        <p className="text-gray-500">Bienvenido al sistema de gestión agrícola.</p>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
            <div className={`${stat.color} p-4 rounded-full text-white shadow-lg`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ACCESOS RÁPIDOS */}
      <h3 className="text-xl font-bold text-gray-800 mb-4">Accesos Rápidos</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          onClick={() => navigate('/ventas')}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 rounded-xl shadow-lg cursor-pointer hover:scale-[1.02] transition transform relative overflow-hidden"
        >
          <div className="relative z-10">
            <h4 className="text-2xl font-bold mb-1">Nueva Venta</h4>
            <p className="opacity-90">Registrar salida de productos</p>
          </div>
          <ArrowRight className="absolute bottom-6 right-6 opacity-50" size={40} />
        </div>

        <div 
           onClick={() => navigate('/inventario')}
           className="bg-white p-6 rounded-xl shadow border border-gray-200 cursor-pointer hover:border-emerald-500 transition group"
        >
          <div className="flex justify-between items-center">
            <div>
               <h4 className="text-xl font-bold text-gray-800 group-hover:text-emerald-600 transition">Inventario</h4>
               <p className="text-gray-500">Gestionar stock y productos</p>
            </div>
            <Package className="text-gray-300 group-hover:text-emerald-500 transition" size={32} />
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;