import { useState, useEffect } from 'react';

export default function Inventario() {
  const [inventario, setInventario] = useState([]);
  const [color, setColor] = useState('');
  const [tamano, setTamano] = useState('1/32');
  const [hojas, setHojas] = useState('');

  // Función para cargar los datos del backend
  const cargarInventario = async () => {
    try {
      const respuesta = await fetch('http://localhost:3001/api/inventario');
      const datos = await respuesta.json();
      setInventario(datos);
    } catch (error) {
      console.error('Error al cargar el inventario:', error);
    }
  };

  // Cargar datos al iniciar el componente
  useEffect(() => {
    cargarInventario();
  }, []);

  // Función para enviar nuevas hojas al backend
  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!color || !hojas) return alert('Por favor llena todos los campos');

    try {
      const respuesta = await fetch('http://localhost:3001/api/inventario/sumar-hojas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          color: color,
          tamano: tamano,
          hojas_nuevas: parseInt(hojas)
        })
      });

      if (respuesta.ok) {
        // Limpiamos el formulario y recargamos la lista
        setColor('');
        setHojas('');
        cargarInventario();
      }
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  // Función auxiliar para calcular el total de piezas
  const calcularPiezas = (hojas, tamano) => {
    const multiplicador = tamano === '1/32' ? 32 : 64;
    return hojas * multiplicador;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Mi Papel 📝</h2>
      
      {/* Formulario para agregar hojas */}
      <form onSubmit={manejarEnvio} className="flex gap-4 mb-8 items-end flex-wrap">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
          <input 
            type="text" 
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="Ej: Rojo"
            className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tamaño</label>
          <select 
            value={tamano}
            onChange={(e) => setTamano(e.target.value)}
            className="w-full border border-gray-300 rounded p-2 bg-white"
          >
            <option value="1/32">1/32</option>
            <option value="1/64">1/64</option>
          </select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Hojas Cortadas</label>
          <input 
            type="number" 
            min="1"
            value={hojas}
            onChange={(e) => setHojas(e.target.value)}
            placeholder="Cantidad"
            className="w-full border border-gray-300 rounded p-2"
          />
        </div>

        <button 
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors h-[42px]"
        >
          Sumar Hojas
        </button>
      </form>

      {/* Lista de inventario actual */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {inventario.map((item) => (
          <div key={item.id} className="border border-gray-200 rounded p-4 bg-gray-50 flex flex-col items-center">
            <h3 className="text-lg font-bold text-gray-800 capitalize">{item.color}</h3>
            <span className="text-sm text-gray-500 mb-2">Tamaño: {item.tamano}</span>
            <div className="flex flex-col items-center mt-2">
              <span className="text-3xl font-black text-blue-600">
                {calcularPiezas(item.hojas_completadas, item.tamano)}
              </span>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Piezas listas</span>
            </div>
            <span className="text-xs text-gray-400 mt-2">({item.hojas_completadas} hojas completas)</span>
          </div>
        ))}
      </div>
    </div>
  );
}