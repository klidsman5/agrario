import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, History, LogOut, Sprout, ShieldAlert, UserPlus } from 'lucide-react';

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const usuario = localStorage.getItem('usuario') || 'Usuario';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  // Configuración del Menú
  const menuItems = [
    { path: '/dashboard', label: 'Panel Principal', icon: LayoutDashboard },
    { path: '/inventario', label: 'Inventario', icon: Package },
    { path: '/ventas', label: 'Caja / Venta', icon: ShoppingCart },
    { path: '/historial', label: 'Historial Ventas', icon: History },
    { path: '/auditoria', label: 'Seguridad / Logs', icon: ShieldAlert },
    { path: '/registrar-usuario', label: 'Crear Usuario', icon: UserPlus },
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      
      {/* BARRA LATERAL (SIDEBAR) */}
      <aside className="w-64 bg-emerald-900 text-white flex flex-col shadow-2xl">
        <div className="p-6 flex items-center gap-3 border-b border-emerald-800">
          <Sprout size={32} className="text-emerald-400" />
          <div>
            <h1 className="text-xl font-bold tracking-wide">AGRO-SYS</h1>
            <p className="text-xs text-emerald-300">Cooperativa v1.0</p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 
                  ${isActive 
                    ? 'bg-emerald-700 text-white shadow-md translate-x-1' 
                    : 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
                  }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-sm font-bold">
              {usuario.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{usuario}</p>
              <p className="text-xs text-emerald-400">Conectado</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-red-600/20 text-red-200 py-2 rounded hover:bg-red-600 hover:text-white transition"
          >
            <LogOut size={16} /> Salir
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}

export default Layout;