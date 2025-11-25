import React from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { Assignment, CheckCircle, Schedule, TrendingUp } from '@mui/icons-material';

const KPICard = ({ title, value, icon, color, subtitle }) => (
    <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', height: '100%' }}>
        <Box sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: `${color}.light`,
            color: `${color}.main`,
            mr: 2,
            display: 'flex'
        }}>
            {icon}
        </Box>
        <Box>
            <Typography variant="body2" color="text.secondary">
                {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold">
                {value}
            </Typography>
            {subtitle && (
                <Typography variant="caption" color="text.secondary">
                    {subtitle}
                </Typography>
            )}
        </Box>
    </Paper>
);

const ReportKPIs = ({ stats }) => {
    return (
        <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
                <KPICard
                    title="Total Tickets"
                    value={stats.total}
                    icon={<Assignment fontSize="large" />}
                    color="primary"
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <KPICard
                    title="Resueltos"
                    value={stats.resolved}
                    icon={<CheckCircle fontSize="large" />}
                    color="success"
                    subtitle={`${stats.resolutionRate}% Tasa de resolución`}
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <KPICard
                    title="Abiertos"
                    value={stats.open}
                    icon={<TrendingUp fontSize="large" />}
                    color="warning"
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <KPICard
                    title="Tiempo Promedio"
                    value={stats.avgResolutionTime}
                    icon={<Schedule fontSize="large" />}
                    color="info"
                    subtitle="Horas para resolver"
                />
            </Grid>
        </Grid>
    );
};

export default ReportKPIs;
