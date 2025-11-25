import React from 'react';
import {
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Avatar,
    Box
} from '@mui/material';

const AgentPerformanceTable = ({ agents }) => {
    return (
        <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
                Rendimiento por Agente
            </Typography>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Agente</TableCell>
                            <TableCell align="center">Asignados</TableCell>
                            <TableCell align="center">Resueltos</TableCell>
                            <TableCell align="center">Tasa Res.</TableCell>
                            <TableCell align="center">Tiempo Prom.</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {agents.map((agent) => (
                            <TableRow key={agent.email}>
                                <TableCell component="th" scope="row">
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Avatar
                                            sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
                                            src={agent.photoURL}
                                        >
                                            {agent.name.charAt(0)}
                                        </Avatar>
                                        <Typography variant="body2">{agent.name}</Typography>
                                    </Box>
                                </TableCell>
                                <TableCell align="center">{agent.assigned}</TableCell>
                                <TableCell align="center">{agent.resolved}</TableCell>
                                <TableCell align="center">
                                    <Box sx={{
                                        display: 'inline-block',
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 1,
                                        bgcolor: agent.resolutionRate >= 80 ? 'success.light' : agent.resolutionRate >= 50 ? 'warning.light' : 'error.light',
                                        color: agent.resolutionRate >= 80 ? 'success.dark' : agent.resolutionRate >= 50 ? 'warning.dark' : 'error.dark',
                                        fontWeight: 'bold',
                                        fontSize: '0.75rem'
                                    }}>
                                        {agent.resolutionRate}%
                                    </Box>
                                </TableCell>
                                <TableCell align="center">{agent.avgTime}h</TableCell>
                            </TableRow>
                        ))}
                        {agents.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                                        No hay datos de agentes para este período
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default AgentPerformanceTable;
