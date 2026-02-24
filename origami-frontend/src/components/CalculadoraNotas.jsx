import { useState } from 'react';

export default function CalculadoraNotas() {
  const [notas, setNotas] = useState([]);
  const [cantidad, setCantidad] = useState('');
  const [color, setColor] = useState('');
  const [tamano, setTamano] = useState('1/32');

  const agregarNota = (e) => {
    e.preventDefault();
    if (!cantidad || !color) return;

    const nuevaNota = {
      id: Date.now(),
      cantidad: parseInt(cantidad), // Aseguramos que se guarde como número
      color,
      tamano
    };
    
    setNotas([...notas, nuevaNota]);
    setCantidad('');
    setColor('');
  };

  const eliminarNota = (id) => {
    setNotas(notas.filter(nota => nota.id !== id));
  };

  // Función clave: Calcula cuántas hojas ENTERAS necesitas
  const calcularHojas = (cantidadPiezas, tamano) => {
    const divisor = tamano === '1/32' ? 32 : 64;
    // Math.ceil redondea hacia arriba: 33/32 = 1.03125 -> Se convierte en 2
    return Math.ceil(cantidadPiezas / divisor);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-t-4 border-yellow-400">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Calculadora Rápida 🧮</h2>
      <p className="text-sm text-gray-500 mb-4">Usa este espacio para planificar tus piezas antes de crear el proyecto.</p>

      <form onSubmit={agregarNota} className="flex gap-4 mb-6 items-end flex-wrap">
        <div className="flex-1 min-w-[120px]">
          <label className="block text-xs font-medium text-gray-700 mb-1">Piezas Totales</label>
          <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="Ej: 800" className="w-full border rounded p-2 text-sm"/>
        </div>
        <div className="flex-1 min-w-[120px]">
          <label className="block text-xs font-medium text-gray-700 mb-1">Color</label>
          <input type="text" value={color} onChange={(e) => setColor(e.target.value)} placeholder="Ej: Rojo" className="w-full border rounded p-2 text-sm"/>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Tamaño</label>
          <select value={tamano} onChange={(e) => setTamano(e.target.value)} className="w-full border rounded p-2 text-sm">
            <option value="1/32">1/32</option>
            <option value="1/64">1/64</option>
          </select>
        </div>
        <button type="submit" className="bg-yellow-400 text-yellow-900 font-bold px-4 py-2 rounded hover:bg-yellow-500 text-sm h-[38px]">
          Fijar Nota
        </button>
      </form>

      {/* Grid de Notas Adhesivas */}
      <div className="flex flex-wrap gap-4">
        {notas.map((nota) => {
          // Calculamos las hojas justas para esta nota en específico
          const hojasNecesarias = calcularHojas(nota.cantidad, nota.tamano);
          
          return (
            <div key={nota.id} className="relative bg-yellow-100 p-4 rounded shadow-sm border border-yellow-300 w-44 transform rotate-1 hover:rotate-0 transition-transform">
              <button 
                onClick={() => eliminarNota(nota.id)}
                className="absolute top-1 right-2 text-yellow-600 hover:text-red-500 font-bold"
              >
                ✕
              </button>
              <p className="text-sm text-yellow-800 font-semibold mb-1 capitalize">{nota.color}</p>
              <p className="text-xs text-yellow-700 mb-2">Tamaño: {nota.tamano}</p>
              
              <p className="text-2xl font-black text-yellow-900">
                {nota.cantidad} <span className="text-xs font-normal">pzs</span>
              </p>
              
              {/* Nueva etiqueta que muestra el resultado en hojas */}
              <div className="mt-2 bg-yellow-300 px-2 py-1 rounded text-xs font-bold text-yellow-900 inline-block shadow-sm">
                Cortar: {hojasNecesarias} {hojasNecesarias === 1 ? 'hoja' : 'hojas'}
              </div>
            </div>
          );
        })}
        {notas.length === 0 && <p className="text-sm text-gray-400 italic w-full text-center">No hay notas creadas.</p>}
      </div>
    </div>
  );
}