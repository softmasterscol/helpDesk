// src/components/TicketStatusChart.js
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';

// Registrar componentes de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

const TicketStatusChart = ({ chartData }) => {

  const data = {
    labels: ['Abiertos', 'En Progreso', 'Cerrados'],
    datasets: [
      {
        label: 'Estado de Tickets',
        data: chartData, // [abiertos, enProgreso, cerrados]
        backgroundColor: [
          'rgba(75, 192, 192, 0.7)', // Verde
          'rgba(255, 159, 64, 0.7)', // Naranja
          'rgba(255, 99, 132, 0.7)',  // Rojo
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Tickets por Estado
      </Typography>
      <Box sx={{ maxHeight: '350px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Doughnut data={data} options={options} />
      </Box>
    </Paper>
  );
};

export default TicketStatusChart;