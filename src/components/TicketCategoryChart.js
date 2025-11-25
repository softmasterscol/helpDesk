// src/components/TicketCategoryChart.js
import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';

// Registrar componentes para Gráfico de Barras
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const TicketCategoryChart = ({ tickets, categories }) => {

  // Contamos tickets por categoría
  const categoryCounts = categories.map(category => {
    return tickets.filter(ticket => ticket.categoria === category).length;
  });

  const data = {
    labels: categories, // Eje X: ['Soporte TI', 'Ventas']
    datasets: [
      {
        label: 'Nº de Tickets',
        data: categoryCounts, // Eje Y: [5, 2]
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    indexAxis: 'y', // Gráfico de barras horizontal
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
      },
    },
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Tickets por Categoría
      </Typography>
      <Box sx={{ height: '350px' }}>
        <Bar data={data} options={options} />
      </Box>
    </Paper>
  );
};

export default TicketCategoryChart;