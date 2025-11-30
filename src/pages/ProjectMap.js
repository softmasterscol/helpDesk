// src/pages/ProjectMap.js
import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  applyEdgeChanges,
  applyNodeChanges,
  addEdge,
  MiniMap
} from 'reactflow';
import 'reactflow/dist/style.css';

// Componentes MUI
import { Box, Paper, Typography, Button, TextField, Alert, CircularProgress, Snackbar, Tooltip } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize'; // Icono para la plantilla

// Hooks y Servicios
import { useAuth } from '../context/AuthContext';
import { saveMap, getMap } from '../services/mapService';

// Configuración inicial por defecto
const defaultNodes = [
  { 
    id: '1', 
    type: 'input', 
    data: { label: '🏢 Nodo Central' }, 
    position: { x: 250, y: 50 },
    style: { background: '#1976d2', color: 'white', border: '1px solid #1976d2', width: 150, textAlign: 'center' }
  }
];

const ProjectMap = () => {
  const { currentUser } = useAuth();
  
  // Estados del Mapa
  const [nodes, setNodes] = useState(defaultNodes);
  const [edges, setEdges] = useState([]);
  const [newNodeName, setNewNodeName] = useState('');

  // Estados de Interfaz
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  // --- 1. CARGAR MAPA AL INICIAR ---
  useEffect(() => {
    const loadMapData = async () => {
      if (!currentUser?.orgId) return;
      setLoading(true);
      try {
        const savedMap = await getMap(currentUser.orgId);
        if (savedMap) {
          setNodes(savedMap.nodes || defaultNodes);
          setEdges(savedMap.edges || []);
        }
      } catch (error) {
        console.error("Error cargando mapa:", error);
        showNotification("Error al cargar el mapa.", "error");
      }
      setLoading(false);
    };
    loadMapData();
  }, [currentUser]);

  // --- 2. GUARDAR MAPA ---
  const handleSaveMap = async () => {
    if (!currentUser?.orgId) return;
    setSaving(true);
    try {
      await saveMap(currentUser.orgId, nodes, edges);
      showNotification("¡Mapa guardado exitosamente!", "success");
    } catch (error) {
      showNotification("No se pudo guardar el mapa.", "error");
    }
    setSaving(false);
  };

  // --- 3. CARGAR PLANTILLA (NUEVO) ---
  const handleLoadTemplate = () => {
    // Preguntar antes de borrar
    if (nodes.length > 1 && !window.confirm("¿Cargar plantilla? Esto reemplazará tu dibujo actual.")) {
      return;
    }

    // Definir la estructura de la plantilla
    const templateNodes = [
      { id: 't1', type: 'input', data: { label: '☁️ Internet ISP' }, position: { x: 300, y: 0 }, style: { background: '#0288d1', color: 'white', width: 120 } },
      { id: 't2', data: { label: '🔒 Firewall' }, position: { x: 300, y: 100 }, style: { background: '#d32f2f', color: 'white', width: 100 } },
      { id: 't3', data: { label: '🖧 Switch Core' }, position: { x: 300, y: 200 }, style: { background: '#ed6c02', color: 'white', width: 120 } },
      { id: 't4', data: { label: '🖥️ Servidor App' }, position: { x: 100, y: 350 }, style: { background: '#2e7d32', color: 'white' } },
      { id: 't5', data: { label: '🗄️ Base de Datos' }, position: { x: 300, y: 350 }, style: { background: '#9c27b0', color: 'white' } },
      { id: 't6', data: { label: '📶 Wi-Fi Invitados' }, position: { x: 500, y: 350 }, style: { background: '#00bcd4', color: 'white' } },
    ];

    const templateEdges = [
      { id: 'e1-2', source: 't1', target: 't2', animated: true, style: { stroke: '#555' } },
      { id: 'e2-3', source: 't2', target: 't3', animated: true, style: { stroke: '#555' } },
      { id: 'e3-4', source: 't3', target: 't4', type: 'smoothstep', style: { stroke: '#2e7d32' } },
      { id: 'e3-5', source: 't3', target: 't5', type: 'smoothstep', style: { stroke: '#9c27b0' } },
      { id: 'e3-6', source: 't3', target: 't6', type: 'smoothstep', style: { stroke: '#00bcd4' } },
    ];

    setNodes(templateNodes);
    setEdges(templateEdges);
    showNotification("Plantilla cargada. ¡No olvides guardar!", "info");
  };

  // Helper para notificaciones
  const showNotification = (message, severity) => {
    setNotification({ open: true, message, severity });
  };

  // --- MANEJADORES REACT FLOW ---
  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#1976d2' } }, eds)),
    []
  );

  // Agregar nodos manuales
  const handleAddNode = () => {
    if (!newNodeName.trim()) return;
    const newNode = {
      id: `node-${Date.now()}`,
      data: { label: newNodeName },
      position: { x: Math.random() * 400 + 50, y: Math.random() * 300 + 50 },
      style: { background: '#fff', border: '1px solid #555', padding: '10px', borderRadius: '8px', width: 160, textAlign: 'center' },
    };
    setNodes((nds) => [...nds, newNode]);
    setNewNodeName('');
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ height: '85vh', p: 2, display: 'flex', flexDirection: 'column' }}>
      
      {/* Panel de Control */}
      <Paper elevation={2} sx={{ p: 2, mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h6" sx={{ mr: 2 }}>🗺️ Editor de Arquitectura</Typography>
        
        <TextField 
          label="Nombre del Nodo" size="small" 
          value={newNodeName} onChange={(e) => setNewNodeName(e.target.value)}
          sx={{ width: 200 }} placeholder="Ej: Base de Datos..."
        />
        <Button variant="contained" onClick={handleAddNode} disabled={!newNodeName}>Agregar</Button>

        {/* Botón de Plantilla (NUEVO) */}
        <Tooltip title="Carga una estructura de ejemplo">
          <Button 
            variant="outlined" 
            color="info" 
            startIcon={<DashboardCustomizeIcon />}
            onClick={handleLoadTemplate}
            sx={{ ml: 2 }}
          >
            Cargar Plantilla
          </Button>
        </Tooltip>

        {/* Botón de Guardar */}
        <Box sx={{ ml: 'auto' }}>
           <Button 
             variant="contained" 
             color="secondary" 
             startIcon={saving ? <CircularProgress size={20} color="inherit"/> : <SaveIcon />}
             onClick={handleSaveMap}
             disabled={saving}
           >
             {saving ? "Guardando..." : "Guardar Mapa"}
           </Button>
        </Box>
      </Paper>

      {/* Lienzo */}
      <Paper elevation={3} sx={{ flexGrow: 1, border: '1px solid #ddd', bgcolor: '#f9f9f9' }}>
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background color="#ccc" gap={20} size={1} />
          <Controls />
          <MiniMap style={{ height: 100 }} zoomable pannable />
        </ReactFlow>
      </Paper>

      {/* Notificación flotante */}
      <Snackbar 
        open={notification.open} 
        autoHideDuration={4000} 
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={notification.severity} variant="filled">
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProjectMap;