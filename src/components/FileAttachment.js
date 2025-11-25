// src/components/FileAttachment.js
import React from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    Chip,
    Grid
} from '@mui/material';
import {
    Download as DownloadIcon,
    Visibility as VisibilityIcon
} from '@mui/icons-material';
import * as Icons from '@mui/icons-material';
import { formatFileSize, getFileIcon } from '../services/fileService';

const FileAttachment = ({ attachment, showPreview = true }) => {
    const { name, url, size, type } = attachment;

    const handleDownload = () => {
        window.open(url, '_blank');
    };

    const handlePreview = () => {
        window.open(url, '_blank');
    };

    const getIconComponent = () => {
        const iconName = getFileIcon(type);
        const IconComponent = Icons[iconName] || Icons.InsertDriveFile;
        return <IconComponent sx={{ fontSize: 40, color: 'primary.main' }} />;
    };

    const isImage = type.startsWith('image/');

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                '&:hover': {
                    bgcolor: 'action.hover',
                },
            }}
        >
            {/* Icono o preview de imagen */}
            <Box sx={{ flexShrink: 0 }}>
                {isImage && showPreview ? (
                    <Box
                        component="img"
                        src={url}
                        alt={name}
                        sx={{
                            width: 60,
                            height: 60,
                            objectFit: 'cover',
                            borderRadius: 1,
                            cursor: 'pointer',
                        }}
                        onClick={handlePreview}
                    />
                ) : (
                    getIconComponent()
                )}
            </Box>

            {/* Información del archivo */}
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {formatFileSize(size)}
                </Typography>
            </Box>

            {/* Acciones */}
            <Box sx={{ flexShrink: 0, display: 'flex', gap: 1 }}>
                {isImage && (
                    <IconButton
                        size="small"
                        onClick={handlePreview}
                        title="Ver imagen"
                        color="primary"
                    >
                        <VisibilityIcon />
                    </IconButton>
                )}
                <IconButton
                    size="small"
                    onClick={handleDownload}
                    title="Descargar"
                    color="primary"
                >
                    <DownloadIcon />
                </IconButton>
            </Box>
        </Paper>
    );
};

/**
 * Componente para mostrar una lista de archivos adjuntos
 */
export const FileAttachmentList = ({ attachments, title = "Archivos Adjuntos" }) => {
    if (!attachments || attachments.length === 0) {
        return null;
    }

    return (
        <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
                {title} ({attachments.length})
            </Typography>
            <Grid container spacing={2}>
                {attachments.map((attachment, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                        <FileAttachment attachment={attachment} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default FileAttachment;
