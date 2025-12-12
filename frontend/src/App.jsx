import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import Dashboard from './Dashboard';
import Inventario from './Inventario'; 
import Ventas from './Ventas';
import NuevoProducto from './NuevoProducto';
import Historial from './Historial';
import NuevoCliente from './NuevoCliente';
import Auditoria from './Auditoria';
import RegistrarUsuario from './RegistrarUsuario';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta 1: Login (Inicio) */}
        <Route path="/" element={<Login />} />
        
        {/* Ruta 2: Panel Principal */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Ruta 3: El Inventario (Aquí estaba el error) */}
        <Route path="/inventario" element={<Inventario />} />

        <Route path="/ventas" element={<Ventas />} />

        <Route path="/nuevo-producto" element={<NuevoProducto />} />

        <Route path="/historial" element={<Historial />} /> 
        <Route path="/nuevo-cliente" element={<NuevoCliente />} />
        <Route path="/auditoria" element={<Auditoria />} />
        <Route path="/registrar-usuario" element={<RegistrarUsuario />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;