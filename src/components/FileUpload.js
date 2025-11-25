// src/components/FileUpload.js
import React, { useState, useRef } from 'react';
import {
    Box,
    Button,
    IconButton,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Typography,
    LinearProgress,
    Alert,
    Paper
} from '@mui/material';
import {
    CloudUpload as CloudUploadIcon,
    Delete as DeleteIcon,
    AttachFile as AttachFileIcon
} from '@mui/icons-material';
import { validateFile, formatFileSize, getFileIcon } from '../services/fileService';
import * as Icons from '@mui/icons-material';

const FileUpload = ({ onFilesChange, maxFiles = 5, disabled = false }) => {
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [errors, setErrors] = useState([]);
    const fileInputRef = useRef(null);

    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files);
        const newErrors = [];
        const validFiles = [];

        // Validar cada archivo
        files.forEach((file) => {
            const validation = validateFile(file);
            if (validation.valid) {
                validFiles.push(file);
            } else {
                newErrors.push(`${file.name}: ${validation.error}`);
            }
        });

        // Verificar límite de archivos
        const totalFiles = selectedFiles.length + validFiles.length;
        if (totalFiles > maxFiles) {
            newErrors.push(`Solo puedes subir un máximo de ${maxFiles} archivos`);
            const allowedCount = maxFiles - selectedFiles.length;
            validFiles.splice(allowedCount);
        }

        setErrors(newErrors);

        if (validFiles.length > 0) {
            const updatedFiles = [...selectedFiles, ...validFiles];
            setSelectedFiles(updatedFiles);
            onFilesChange(updatedFiles);
        }

        // Limpiar input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleRemoveFile = (index) => {
        const updatedFiles = selectedFiles.filter((_, i) => i !== index);
        setSelectedFiles(updatedFiles);
        onFilesChange(updatedFiles);

        // Limpiar error si se eliminan archivos
        if (updatedFiles.length < maxFiles) {
            setErrors([]);
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const getIconComponent = (fileType) => {
        const iconName = getFileIcon(fileType);
        const IconComponent = Icons[iconName] || Icons.InsertDriveFile;
        return <IconComponent />;
    };

    return (
        <Box>
            <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                style={{ display: 'none' }}
                disabled={disabled}
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.txt"
            />

            <Button
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                onClick={handleButtonClick}
                disabled={disabled || selectedFiles.length >= maxFiles}
                fullWidth
            >
                Seleccionar Archivos ({selectedFiles.length}/{maxFiles})
            </Button>

            {errors.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    {errors.map((error, index) => (
                        <Alert key={index} severity="error" sx={{ mb: 1 }}>
                            {error}
                        </Alert>
                    ))}
                </Box>
            )}

            {selectedFiles.length > 0 && (
                <Paper variant="outlined" sx={{ mt: 2, maxHeight: 300, overflow: 'auto' }}>
                    <List dense>
                        {selectedFiles.map((file, index) => (
                            <ListItem key={index}>
                                <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                                    {getIconComponent(file.type)}
                                </Box>
                                <ListItemText
                                    primary={file.name}
                                    secondary={formatFileSize(file.size)}
                                />
                                <ListItemSecondaryAction>
                                    <IconButton
                                        edge="end"
                                        aria-label="delete"
                                        onClick={() => handleRemoveFile(index)}
                                        disabled={disabled}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </ListItemSecondaryAction>
                            </ListItem>
                        ))}
                    </List>
                </Paper>
            )}

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Tipos permitidos: Imágenes, PDFs, Documentos de Office, ZIP, TXT. Tamaño máximo: 10MB por archivo.
            </Typography>
        </Box>
    );
};

export default FileUpload;
