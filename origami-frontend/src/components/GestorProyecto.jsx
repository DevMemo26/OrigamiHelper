import { useState } from 'react';

// Este componente recibe el proyecto completo por "props" y una función para recargar los datos
export default function GestorProyecto({ proyecto, alActualizar }) {
  // Por defecto, seleccionamos la primera pieza del proyecto para el formulario
  const [piezaSeleccionadaId, setPiezaSeleccionadaId] = useState(
    proyecto.piezas_proyecto.length > 0 ? proyecto.piezas_proyecto[0].id : ''
  );
  const [hojasNuevas, setHojasNuevas] = useState('');

  const sumarHojas = async (e) => {
    e.preventDefault();
    if (!piezaSeleccionadaId || !hojasNuevas) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/piezas/${piezaSeleccionadaId}/sumar-hojas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hojas_nuevas: hojasNuevas })
      });

      if (res.ok) {
        setHojasNuevas('');
        alActualizar(); // Llama al backend para recargar los datos fresquitos
      }
    } catch (error) {
      console.error("Error al sumar hojas", error);
    }
  };

  const calcularMultiplicador = (tamano) => tamano === '1/32' ? 32 : 64;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-500 mb-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{proyecto.nombre}</h2>
          {proyecto.url_tutorial && (
            <a href={proyecto.url_tutorial} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-sm mt-1 inline-block">🔗 Ver Tutorial</a>
          )}
        </div>
        {proyecto.url_imagen && (
          <img src={proyecto.url_imagen} alt="Referencia" className="w-24 h-24 object-cover rounded shadow" />
        )}
      </div>

      <hr className="my-6 border-gray-200" />

      <h3 className="text-xl font-bold text-gray-800 mb-4">Mi Papel 📝</h3>

      {/* Formulario de carga (Como en tu imagen, pero con Select para evitar errores) */}
      <form onSubmit={sumarHojas} className="flex gap-4 mb-8 items-end flex-wrap bg-gray-50 p-4 rounded border">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Color a cortar</label>
          <select 
            value={piezaSeleccionadaId} 
            onChange={(e) => setPiezaSeleccionadaId(e.target.value)}
            className="w-full border border-gray-300 rounded p-2"
          >
            {proyecto.piezas_proyecto.map(p => (
              <option key={p.id} value={p.id}>{p.color} ({p.tamano})</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Hojas Cortadas</label>
          <input 
            type="number" 
            min="1"
            value={hojasNuevas}
            onChange={(e) => setHojasNuevas(e.target.value)}
            placeholder="Cantidad"
            className="w-full border border-gray-300 rounded p-2"
          />
        </div>

        <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-medium h-[42px]">
          Sumar Hojas
        </button>
      </form>

      {/* Tarjetas de progreso (Como en tu imagen + Cálculo de Faltantes) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {proyecto.piezas_proyecto.map((pieza) => {
          const piezasListas = (pieza.hojas_cortadas || 0) * calcularMultiplicador(pieza.tamano);
          const piezasFaltantes = pieza.cantidad_necesaria - piezasListas;
          const completado = piezasListas >= pieza.cantidad_necesaria;

          return (
            <div key={pieza.id} className={`border rounded p-4 flex flex-col items-center relative overflow-hidden ${completado ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white'}`}>
              
              <h3 className="text-lg font-bold text-gray-800 capitalize">{pieza.color}</h3>
              <span className="text-sm text-gray-500 mb-2">Tamaño: {pieza.tamano}</span>
              
              <div className="flex flex-col items-center my-3">
                <span className={`text-4xl font-black ${completado ? 'text-green-600' : 'text-blue-600'}`}>
                  {piezasListas}
                </span>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Piezas listas</span>
                <span className="text-xs text-gray-400 mt-1">({pieza.hojas_cortadas || 0} hojas completas)</span>
              </div>

              {/* Indicador de Faltantes */}
              <div className="w-full mt-2 pt-2 border-t border-gray-100 text-center">
                {completado ? (
                  <span className="text-sm font-bold text-green-600">¡Meta completada! 🎉</span>
                ) : (
                  <span className="text-sm font-medium text-red-500">
                    Faltan {piezasFaltantes} piezas (Objetivo: {pieza.cantidad_necesaria})
                  </span>
                )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}