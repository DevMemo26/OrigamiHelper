import Inventario from './components/Inventario';
import Proyectos from './components/Proyectos';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-black text-blue-800 tracking-tight">Gestor de Origami 3D</h1>
        <p className="text-gray-600 mt-2 text-lg">Control de piezas y proyectos</p>
      </header>
      
      <main className="max-w-5xl mx-auto">
        <Proyectos />
      </main>
    </div>
  );
}

export default App;