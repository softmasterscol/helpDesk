import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Box,
    Typography,
    Button,
    TextField,
    Paper,
    CircularProgress
} from '@mui/material';
import { Download, Refresh } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useOrg } from '../context/OrgContext';
import { getTicketsForReport, getAgentsByOrgId } from '../services/ticketService';
import ReportKPIs from '../components/reports/ReportKPIs';
import TicketsTrendChart from '../components/reports/TicketsTrendChart';
import AgentPerformanceTable from '../components/reports/AgentPerformanceTable';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
    const { currentUser } = useAuth();
    const { orgData } = useOrg();

    // Estado de fechas (por defecto últimos 30 días)
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [agents, setAgents] = useState([]);

    // Cargar datos
    const fetchReportData = async () => {
        if (!currentUser?.orgId) {
            console.error("OrgId no encontrado en currentUser:", currentUser);
            return;
        }

        console.log("Iniciando generación de reporte para:", currentUser.orgId, "Rol:", currentUser.role);

        setLoading(true);
        try {
            // 1. Obtener tickets
            let tickets = [];
            try {
                console.log("Solicitando tickets...");
                tickets = await getTicketsForReport(currentUser.orgId, startDate, endDate);
                console.log("Tickets obtenidos:", tickets.length);
            } catch (err) {
                console.error("Error obteniendo tickets:", err);
                alert(`Error obteniendo tickets: ${err.message}`);
                throw err; // Re-lanzar para detener
            }

            // 2. Obtener agentes (para nombres) - Solo si es Admin
            let agentsList = [];
            if (currentUser.role === 'Admin') {
                try {
                    console.log("Solicitando agentes (Admin)...");
                    agentsList = await getAgentsByOrgId(currentUser.orgId);
                    setAgents(agentsList);
                    console.log("Agentes obtenidos:", agentsList.length);
                } catch (err) {
                    console.error("Error obteniendo agentes (continuando sin nombres):", err);
                }
            } else {
                console.log("Omitiendo carga de agentes (Rol no es Admin)");
            }

            // 3. Procesar datos
            processData(tickets, agentsList);

        } catch (error) {
            console.error("Error general al generar reporte:", error);
        } finally {
            setLoading(false);
        }
    };

    const processData = (tickets, agentsList) => {
        // --- KPIs ---
        const total = tickets.length;
        const resolved = tickets.filter(t => t.estado === 'Cerrado').length;
        const open = total - resolved;
        const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

        // Tiempo promedio (solo resueltos)
        let totalTime = 0;
        let resolvedCount = 0;
        tickets.forEach(t => {
            if (t.estado === 'Cerrado' && t.creadoEn && t.actualizadoEn) {
                const diff = t.actualizadoEn - t.creadoEn;
                totalTime += diff;
                resolvedCount++;
            }
        });
        const avgResolutionTime = resolvedCount > 0
            ? (totalTime / resolvedCount / (1000 * 60 * 60)).toFixed(1) // Horas
            : 0;

        // --- Tendencia (Gráfico) ---
        // Agrupar por fecha
        const dates = {};
        const dateArray = [];
        let curr = new Date(startDate);
        const end = new Date(endDate);

        while (curr <= end) {
            const dateStr = curr.toISOString().split('T')[0];
            dates[dateStr] = { created: 0, resolved: 0 };
            dateArray.push(dateStr);
            curr.setDate(curr.getDate() + 1);
        }

        tickets.forEach(t => {
            if (t.creadoEn) {
                const dateStr = t.creadoEn.toISOString().split('T')[0];
                if (dates[dateStr]) dates[dateStr].created++;
            }
            if (t.estado === 'Cerrado' && t.actualizadoEn) {
                const dateStr = t.actualizadoEn.toISOString().split('T')[0];
                if (dates[dateStr]) dates[dateStr].resolved++;
            }
        });

        const chartData = {
            labels: dateArray,
            created: dateArray.map(d => dates[d].created),
            resolved: dateArray.map(d => dates[d].resolved)
        };

        // --- Rendimiento Agentes ---
        const agentStats = {};

        // Inicializar con agentes conocidos
        agentsList.forEach(a => {
            agentStats[a.email] = {
                name: a.displayName || a.email.split('@')[0],
                email: a.email,
                photoURL: a.photoURL,
                assigned: 0,
                resolved: 0,
                totalTime: 0
            };
        });

        tickets.forEach(t => {
            const email = t.asignadoEmail;
            if (email) {
                if (!agentStats[email]) {
                    agentStats[email] = {
                        name: email.split('@')[0],
                        email: email,
                        assigned: 0,
                        resolved: 0,
                        totalTime: 0
                    };
                }

                agentStats[email].assigned++;

                if (t.estado === 'Cerrado') {
                    agentStats[email].resolved++;
                    if (t.creadoEn && t.actualizadoEn) {
                        agentStats[email].totalTime += (t.actualizadoEn - t.creadoEn);
                    }
                }
            }
        });

        const agentsTableData = Object.values(agentStats).map(a => ({
            ...a,
            resolutionRate: a.assigned > 0 ? Math.round((a.resolved / a.assigned) * 100) : 0,
            avgTime: a.resolved > 0 ? (a.totalTime / a.resolved / (1000 * 60 * 60)).toFixed(1) : 0
        }));

        setReportData({
            stats: { total, resolved, open, resolutionRate, avgResolutionTime },
            chartData,
            agentsTableData
        });
    };

    useEffect(() => {
        fetchReportData();
    }, []); // Cargar al inicio

    const handleExportPDF = () => {
        if (!reportData) return;

        const doc = new jsPDF();

        // Título
        doc.setFontSize(20);
        doc.text(`Reporte Helpdesk - ${orgData?.name || 'Organización'}`, 14, 22);

        doc.setFontSize(12);
        doc.text(`Período: ${startDate} a ${endDate}`, 14, 32);

        // KPIs
        doc.setFontSize(14);
        doc.text("Resumen General", 14, 45);

        const kpiData = [
            ['Total Tickets', reportData.stats.total],
            ['Resueltos', reportData.stats.resolved],
            ['Abiertos', reportData.stats.open],
            ['Tasa Resolución', `${reportData.stats.resolutionRate}%`],
            ['Tiempo Promedio', `${reportData.stats.avgResolutionTime} horas`]
        ];

        autoTable(doc, {
            startY: 50,
            head: [['Métrica', 'Valor']],
            body: kpiData,
            theme: 'grid',
            headStyles: { fillColor: [66, 66, 66] }
        });

        // Tabla Agentes
        // doc.lastAutoTable.finalY might work, but let's be safe and check
        const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 60;
        doc.text("Rendimiento por Agente", 14, finalY + 15);

        const agentRows = reportData.agentsTableData.map(a => [
            a.name,
            a.assigned,
            a.resolved,
            `${a.resolutionRate}%`,
            `${a.avgTime}h`
        ]);

        autoTable(doc, {
            startY: finalY + 20,
            head: [['Agente', 'Asignados', 'Resueltos', 'Tasa', 'Tiempo Prom.']],
            body: agentRows,
            theme: 'striped',
            headStyles: { fillColor: [41, 128, 185] }
        });

        doc.save(`reporte_helpdesk_${startDate}_${endDate}.pdf`);
    };

    return (
        <Container maxWidth="xl" sx={{ mb: 4, mt: 4 }}>
            {/* Header y Filtros */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4">Reportes y Analíticas</Typography>

                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        label="Desde"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size="small"
                    />
                    <TextField
                        label="Hasta"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size="small"
                    />
                    <Button
                        variant="contained"
                        startIcon={<Refresh />}
                        onClick={fetchReportData}
                        disabled={loading}
                    >
                        Actualizar
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<Download />}
                        onClick={handleExportPDF}
                        disabled={!reportData || loading}
                    >
                        Exportar PDF
                    </Button>
                </Box>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                    <CircularProgress />
                </Box>
            ) : reportData ? (
                <>
                    {/* KPIs */}
                    <ReportKPIs stats={reportData.stats} />

                    <Grid container spacing={3}>
                        {/* Gráfico Tendencia */}
                        <Grid item xs={12} lg={8}>
                            <TicketsTrendChart data={reportData.chartData} />
                        </Grid>

                        {/* Tabla Agentes */}
                        <Grid item xs={12} lg={4}>
                            <AgentPerformanceTable agents={reportData.agentsTableData} />
                        </Grid>
                    </Grid>
                </>
            ) : (
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography>Selecciona un rango de fechas y haz clic en Actualizar para ver el reporte.</Typography>
                </Paper>
            )}
        </Container>
    );
};

export default Reports;
