// src/components/StatCard.js
import React from 'react';
import { Paper, Typography, Box } from '@mui/material';

const StatCard = ({ title, value, icon, color }) => {
  return (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 3, 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        color: '#fff',
        backgroundColor: color || 'primary.main'
      }}
    >
      <Box>
        <Typography variant="h3">{value}</Typography>
        <Typography variant="subtitle1">{title}</Typography>
      </Box>
      {icon && <Box sx={{ fontSize: '3rem' }}>{icon}</Box>}
    </Paper>
  );
};

export default StatCard;