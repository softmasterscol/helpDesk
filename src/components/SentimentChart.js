// src/components/SentimentChart.js
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';

// Registrar componentes de Chart.js (por si no se han registrado antes)
ChartJS.register(ArcElement, Tooltip, Legend);

const SentimentChart = ({ sentimentData }) => {
  // sentimentData viene como: [negativos, neutrales, positivos]

  const data = {
    labels: ['😡 Enojado / Negativo', '😐 Neutral', '😊 Feliz / Positivo'],
    datasets: [
      {
        label: 'Sentimiento del Cliente',
        data: sentimentData, 
        backgroundColor: [
          'rgba(244, 67, 54, 0.8)',  // Rojo (Error/Enojado)
          'rgba(158, 158, 158, 0.8)', // Gris (Neutral)
          'rgba(76, 175, 80, 0.8)',   // Verde (Success/Feliz)
        ],
        borderColor: [
          'rgba(244, 67, 54, 1)',
          'rgba(158, 158, 158, 1)',
          'rgba(76, 175, 80, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom', // Ponemos la leyenda abajo para que se lea mejor
      },
      title: {
        display: false,
      },
    },
  };

  // Calculamos si hay datos para mostrar, si todo es 0 mostramos mensaje
  const total = sentimentData.reduce((a, b) => a + b, 0);

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        🌡️ Termómetro de Clientes (IA)
      </Typography>
      
      <Box sx={{ width: '100%', maxHeight: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
        {total > 0 ? (
          <Doughnut data={data} options={options} />
        ) : (
          <Typography variant="body2" color="text.secondary">
            Aún no hay datos de sentimiento analizados.
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default SentimentChart;