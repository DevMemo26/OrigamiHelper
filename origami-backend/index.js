require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Conexión a Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// ==========================================
// RUTAS PARA EL INVENTARIO DE PAPEL
// ==========================================

// 1. Ver todo tu inventario
app.get('/api/inventario', async (req, res) => {
  const { data, error } = await supabase.from('inventario').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 2. Añadir hojas cortadas (¡La solución a tu conteo manual!)
app.post('/api/inventario/sumar-hojas', async (req, res) => {
  const { color, tamano, hojas_nuevas } = req.body;
  
  // Verificamos si ya tienes un registro de ese color y tamaño
  const { data: existente, error: errBusqueda } = await supabase
    .from('inventario')
    .select('*')
    .eq('color', color)
    .eq('tamano', tamano)
    .single();

  if (existente) {
    // Si ya existe, simplemente sumamos las hojas nuevas a las que ya tenías
    const { data, error } = await supabase
      .from('inventario')
      .update({ hojas_completadas: existente.hojas_completadas + hojas_nuevas })
      .eq('id', existente.id)
      .select();
      
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    // Si es un color/tamaño nuevo, creamos el registro desde cero
    const { data, error } = await supabase
      .from('inventario')
      .insert([{ color, tamano, hojas_completadas: hojas_nuevas }])
      .select();
      
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }
});

// ==========================================
// RUTAS PARA LOS PROYECTOS Y SUS PIEZAS
// ==========================================

// 3. Crear un nuevo origami con sus requisitos
app.post('/api/proyectos', async (req, res) => {
  const { nombre, url_imagen, url_tutorial, piezas } = req.body;
  // El frontend enviará algo como:
  // piezas = [{ color: 'Blanco', tamano: '1/32', cantidad: 350 }, { color: 'Negro', tamano: '1/32', cantidad: 10 }]

  // Paso A: Guardar la información general del proyecto
  const { data: proyecto, error: errProyecto } = await supabase
    .from('proyectos')
    .insert([{ nombre, url_imagen, url_tutorial }])
    .select()
    .single();

  if (errProyecto) return res.status(500).json({ error: errProyecto.message });

  // Paso B: Guardar los requisitos de piezas vinculados a este proyecto
  if (piezas && piezas.length > 0) {
    const piezasParaInsertar = piezas.map(p => ({
      proyecto_id: proyecto.id,
      color: p.color,
      tamano: p.tamano,
      cantidad_necesaria: p.cantidad
    }));

    const { error: errPiezas } = await supabase
      .from('piezas_proyecto')
      .insert(piezasParaInsertar);

    if (errPiezas) return res.status(500).json({ error: errPiezas.message });
  }

  res.json({ mensaje: 'Proyecto creado con éxito', proyecto });
});

// 4. Ver todos tus proyectos con las piezas que necesitan
app.get('/api/proyectos', async (req, res) => {
  const { data, error } = await supabase
    .from('proyectos')
    .select(`
      *,
      piezas_proyecto (id, color, tamano, cantidad_necesaria, hojas_cortadas)
    `);
    
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Nueva ruta: Sumar hojas a una pieza específica de un proyecto
app.post('/api/piezas/:id/sumar-hojas', async (req, res) => {
  const { id } = req.params;
  const { hojas_nuevas } = req.body;

  // 1. Obtenemos cuántas hojas tiene actualmente
  const { data: piezaActual, error: errGet } = await supabase
    .from('piezas_proyecto')
    .select('hojas_cortadas')
    .eq('id', id)
    .single();

  if (errGet) return res.status(500).json({ error: errGet.message });

  // 2. Le sumamos las nuevas hojas
  const totalHojas = (piezaActual.hojas_cortadas || 0) + parseInt(hojas_nuevas);

  const { data, error } = await supabase
    .from('piezas_proyecto')
    .update({ hojas_cortadas: totalHojas })
    .eq('id', id)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
app.delete('/api/proyectos/:id', async (req, res) => {
  const { id } = req.params;

  // Gracias al "ON DELETE CASCADE", borrar esto también borra sus piezas
  const { error } = await supabase
    .from('proyectos')
    .delete()
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ mensaje: 'Proyecto eliminado con éxito' });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});