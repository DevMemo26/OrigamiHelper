import { useState, useEffect } from 'react';
import CalculadoraNotas from './CalculadoraNotas';
import GestorProyecto from './GestorProyecto';

export default function Proyectos() {
  const [proyectos, setProyectos] = useState([]);
  const [proyectoActivo, setProyectoActivo] = useState(null); // <-- Estado para saber qué proyecto estamos viendo
  
  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [urlImagen, setUrlImagen] = useState('');
  const [urlTutorial, setUrlTutorial] = useState('');
  const [piezasTemporales, setPiezasTemporales] = useState([]);
  const [colorPieza, setColorPieza] = useState('');
  const [tamanoPieza, setTamanoPieza] = useState('1/32');
  const [cantidadPieza, setCantidadPieza] = useState('');

  // 1. Cargar proyectos
  const cargarProyectos = async () => {
    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/proyectos`);
      const datos = await respuesta.json();
      setProyectos(datos);

      // Si tenemos un proyecto abierto, actualizamos sus datos para que se reflejen las nuevas piezas
      if (proyectoActivo) {
        const proyectoActualizado = datos.find(p => p.id === proyectoActivo.id);
        if (proyectoActualizado) setProyectoActivo(proyectoActualizado);
      }
    } catch (error) {
      console.error('Error al cargar proyectos:', error);
    }
  };

  useEffect(() => {
    cargarProyectos();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Funciones del formulario de creación...
  const agregarPiezaLista = (e) => {
    e.preventDefault();
    if (!colorPieza || !cantidadPieza) return;
    setPiezasTemporales([...piezasTemporales, { color: colorPieza, tamano: tamanoPieza, cantidad: parseInt(cantidadPieza) }]);
    setColorPieza('');
    setCantidadPieza('');
  };

  const guardarProyecto = async (e) => {
    e.preventDefault();
    if (!nombre) return alert('El proyecto necesita un nombre');

    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/proyectos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, url_imagen: urlImagen, url_tutorial: urlTutorial, piezas: piezasTemporales })
      });

      if (respuesta.ok) {
        setNombre(''); setUrlImagen(''); setUrlTutorial(''); setPiezasTemporales([]);
        cargarProyectos();
      }
    } catch (error) {
      console.error('Error al guardar proyecto:', error);
    }
  };
  const eliminarProyecto = async (id, nombre) => {
    // Pedimos confirmación antes de borrar
    const confirmar = window.confirm(`¿Estás seguro de que quieres eliminar "${nombre}"? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/proyectos/${id}`, {
        method: 'DELETE'
      });

      if (respuesta.ok) {
        // Recargamos la lista para que desaparezca visualmente
        cargarProyectos();
      }
    } catch (error) {
      console.error('Error al eliminar proyecto:', error);
    }
  };

  // --- RENDERIZADO CONDICIONAL ---

  // Si hay un proyecto activo, mostramos el panel de control de ese proyecto
  if (proyectoActivo) {
    return (
      <div>
        <button 
          onClick={() => setProyectoActivo(null)} 
          className="mb-4 text-gray-600 hover:text-blue-600 font-medium flex items-center gap-2"
        >
          ← Volver a todos los proyectos
        </button>
        
        <GestorProyecto 
          proyecto={proyectoActivo} 
          alActualizar={cargarProyectos} 
        />
      </div>
    );
  }

  // Si NO hay proyecto activo, mostramos la galería, la calculadora y el formulario
  return (
    <div>
      {/* 1. La Calculadora de Borrador */}
      <CalculadoraNotas />

      {/* 2. ZONA DE CREACIÓN DE PROYECTO */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 className="text-xl font-bold mb-4 text-gray-800">Crear Nuevo Diseño</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700">Nombre del Origami</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Cisne Gigante" className="w-full border rounded p-2 mt-1"/>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700">Link de la Imagen</label>
              <input type="text" value={urlImagen} onChange={(e) => setUrlImagen(e.target.value)} placeholder="https://..." className="w-full border rounded p-2 mt-1"/>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700">Link del Tutorial</label>
              <input type="text" value={urlTutorial} onChange={(e) => setUrlTutorial(e.target.value)} placeholder="URL de YouTube, etc." className="w-full border rounded p-2 mt-1"/>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded border">
            <h4 className="font-medium text-sm text-gray-700 mb-2">Piezas Necesarias</h4>
            <div className="flex gap-2 mb-4">
              <input type="text" value={colorPieza} onChange={(e) => setColorPieza(e.target.value)} placeholder="Color" className="w-1/3 border rounded p-1 text-sm"/>
              <select value={tamanoPieza} onChange={(e) => setTamanoPieza(e.target.value)} className="w-1/4 border rounded p-1 text-sm">
                <option value="1/32">1/32</option>
                <option value="1/64">1/64</option>
              </select>
              <input type="number" value={cantidadPieza} onChange={(e) => setCantidadPieza(e.target.value)} placeholder="Cant." className="w-1/4 border rounded p-1 text-sm"/>
              <button onClick={agregarPiezaLista} className="bg-green-500 text-white px-3 rounded hover:bg-green-600 text-sm">+</button>
            </div>
            <ul className="mb-4 space-y-1">
              {piezasTemporales.map((p, index) => (
                <li key={index} className="text-sm bg-white border p-2 rounded flex justify-between">
                  <span>{p.color} ({p.tamano})</span>
                  <span className="font-bold">{p.cantidad} pzs</span>
                </li>
              ))}
            </ul>
            <button onClick={guardarProyecto} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium">
              Guardar Proyecto Completo
            </button>
          </div>
        </div>
      </div>

      {/* 3. GALERÍA DE PROYECTOS GUARDADOS */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis Proyectos 🐉</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proyectos.map((proyecto) => (
          // 1. QUITE 'relative' DEL CONTENEDOR PRINCIPAL DE LA TARJETA
          <div key={proyecto.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm bg-white flex flex-col hover:shadow-md transition-shadow">

            {/* 2. NUEVO CONTENEDOR 'relative' SOLO PARA EL ÁREA DE LA IMAGEN Y EL BOTÓN */}
            {/* Este div ahora define la altura (h-48) de la cabecera */}
            <div className="relative w-full h-48 bg-gray-100">
              
              {/* BOTÓN DE ELIMINAR: Ahora se posiciona dentro de este div relativo */}
              <button 
                onClick={() => eliminarProyecto(proyecto.id, proyecto.nombre)}
                // Le añadí '/80' al color para darle un poco de transparencia y que se vea mejor sobre imágenes
                className="absolute top-2 right-2 bg-red-600/80 text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-700 transition-colors shadow-sm z-10"
                title="Eliminar proyecto"
              >
                <span className="text-sm">🗑️</span>
              </button>

              {/* IMAGEN: Cambié 'h-48' por 'h-full' para que llene el nuevo contenedor */}
              {proyecto.url_imagen ? (
                <img src={proyecto.url_imagen} alt={proyecto.nombre} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 flex-col">
                  <span className="text-4xl opacity-20">🖼️</span>
                  <span className="text-sm mt-2">Sin imagen</span>
                </div>
              )}
            </div>
            
            {/* EL RESTO DEL CONTENIDO (TEXTO Y BOTÓN ABRIR) SE MANTIENE IGUAL ABAJO */}
            <div className="p-4 flex-grow flex flex-col">
              <h3 className="text-xl font-bold text-gray-800 mb-2 truncate">{proyecto.nombre}</h3>
              
              <div className="mt-2 mb-4 flex-grow">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Requiere:</p>
                {/* Usamos slice(0, 3) para mostrar solo las primeras 3 piezas si hay muchas, para que la tarjeta no crezca demasiado */}
                <div className="space-y-1">
                  {proyecto.piezas_proyecto?.slice(0, 3).map((pieza, idx) => (
                    <div key={idx} className="flex justify-between text-sm border-b border-gray-50 pb-1">
                      <span className="text-gray-600 truncate mr-2">{pieza.color} <span className='text-xs opacity-70'>({pieza.tamano})</span></span>
                      <span className="font-medium whitespace-nowrap">{pieza.cantidad_necesaria}</span>
                    </div>
                  ))}
                  {proyecto.piezas_proyecto?.length > 3 && (
                    <p className="text-xs text-blue-500 mt-1 pt-1 font-medium">+ {proyecto.piezas_proyecto.length - 3} colores más...</p>
                  )}
                </div>
              </div>

              {/* BOTÓN MÁGICO PARA ENTRAR AL PROYECTO */}
              <button 
                onClick={() => setProyectoActivo(proyecto)}
                className="w-full bg-blue-50 text-blue-700 border border-blue-200 py-2 rounded font-medium hover:bg-blue-600 hover:text-white transition-colors mt-auto"
              >
                Abrir Panel de Control
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}