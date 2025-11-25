// src/components/Pagination.js
import React from 'react';
import {
    Box,
    TablePagination,
    Typography
} from '@mui/material';

/**
 * Componente de paginación reutilizable
 * @param {number} count - Total de items
 * @param {number} page - Página actual (0-indexed)
 * @param {number} rowsPerPage - Items por página
 * @param {function} onPageChange - Callback al cambiar página
 * @param {function} onRowsPerPageChange - Callback al cambiar items por página
 */
const Pagination = ({
    count,
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange
}) => {
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 2,
                mb: 2
            }}
        >
            <Typography variant="body2" color="text.secondary">
                Mostrando {Math.min(page * rowsPerPage + 1, count)} - {Math.min((page + 1) * rowsPerPage, count)} de {count} tickets
            </Typography>

            <TablePagination
                component="div"
                count={count}
                page={page}
                onPageChange={onPageChange}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={onRowsPerPageChange}
                rowsPerPageOptions={[10, 25, 50, 100]}
                labelRowsPerPage="Tickets por página:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
            />
        </Box>
    );
};

export default Pagination;
