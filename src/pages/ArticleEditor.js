import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Container, Typography, Box, Paper, TextField, Button,
    FormControl, InputLabel, Select, MenuItem, Chip,
    CircularProgress, Alert, Grid, LinearProgress, Divider
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { useAuth } from '../context/AuthContext';
import { createArticle, getArticleById, updateArticle } from '../services/kbService';
import { uploadMultipleFiles } from '../services/fileService';
import FileUpload from '../components/FileUpload';
import { FileAttachmentList } from '../components/FileAttachment';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import 'highlight.js/styles/github-dark.css';

const CATEGORIES = [
    'General',
    'Hardware',
    'Software',
    'Redes',
    'Cuentas de Usuario',
    'Seguridad',
    'Impresoras',
    'Otro'
];

const ArticleEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        category: 'General',
        content: '',
        tags: [],
        attachments: []
    });
    const [tagInput, setTagInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditMode);
    const [error, setError] = useState('');

    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        if (isEditMode) {
            const fetchArticle = async () => {
                try {
                    const data = await getArticleById(id);
                    setFormData({
                        title: data.title,
                        category: data.category || 'General',
                        content: data.content,
                        tags: data.tags || [],
                        attachments: data.attachments || []
                    });
                } catch (err) {
                    setError("Error al cargar el artículo para editar.");
                }
                setInitialLoading(false);
            };
            fetchArticle();
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddTag = (e) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            if (!formData.tags.includes(tagInput.trim())) {
                setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
            }
            setTagInput('');
        }
    };

    const handleDeleteTag = (tagToDelete) => {
        setFormData({
            ...formData,
            tags: formData.tags.filter((tag) => tag !== tagToDelete)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let attachments = [...(formData.attachments || [])];

            if (selectedFiles.length > 0) {
                try {
                    const uploadedFiles = await uploadMultipleFiles(
                        selectedFiles,
                        `kb_${Date.now()}`,
                        currentUser.orgId,
                        (progress) => setUploadProgress(progress)
                    );
                    attachments = [...attachments, ...uploadedFiles];
                } catch (uploadError) {
                    console.error('Error al subir archivos:', uploadError);
                    setError('Error al subir algunos archivos, pero el artículo se guardará');
                }
            }

            const articleDataWithFiles = {
                ...formData,
                attachments
            };

            if (isEditMode) {
                await updateArticle(id, articleDataWithFiles);
                alert("Artículo actualizado exitosamente.");
            } else {
                await createArticle(articleDataWithFiles, currentUser);
                alert("Artículo creado exitosamente.");
            }
            navigate('/kb');
        } catch (err) {
            console.error(err);
            setError("Error al guardar el artículo.");
        }
        setLoading(false);
    };

    if (initialLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Paper sx={{ p: 4 }}>
                <Typography variant="h4" gutterBottom>
                    {isEditMode ? 'Editar Artículo' : 'Nuevo Artículo de Conocimiento'}
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                name="title"
                                label="Título del Artículo"
                                fullWidth
                                required
                                value={formData.title}
                                onChange={handleChange}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Categoría</InputLabel>
                                <Select
                                    name="category"
                                    value={formData.category}
                                    label="Categoría"
                                    onChange={handleChange}
                                >
                                    {CATEGORIES.map((cat) => (
                                        <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Etiquetas (Presiona Enter para agregar)"
                                fullWidth
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleAddTag}
                                helperText="Ej: wifi, error, windows"
                            />
                            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {formData.tags.map((tag, index) => (
                                    <Chip
                                        key={index}
                                        label={tag}
                                        onDelete={() => handleDeleteTag(tag)}
                                    />
                                ))}
                            </Box>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                name="content"
                                label="Contenido (Markdown soportado)"
                                fullWidth
                                required
                                multiline
                                minRows={10}
                                value={formData.content}
                                onChange={handleChange}
                                placeholder="# Título&#10;&#10;Escribe aquí el contenido...&#10;&#10;## Subtítulo&#10;&#10;- Lista con viñetas&#10;- Otro elemento&#10;&#10;**Texto en negrita** y *cursiva*"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                                Archivos Adjuntos (PDFs, imágenes, documentos)
                            </Typography>
                            <FileUpload
                                onFilesChange={setSelectedFiles}
                                disabled={loading}
                                maxFiles={5}
                            />

                            {formData.attachments && formData.attachments.length > 0 && (
                                <Box sx={{ mt: 2 }}>
                                    <FileAttachmentList
                                        attachments={formData.attachments}
                                        title="Archivos actuales"
                                    />
                                </Box>
                            )}

                            {loading && uploadProgress > 0 && (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Subiendo archivos: {Math.round(uploadProgress)}%
                                    </Typography>
                                    <LinearProgress variant="determinate" value={uploadProgress} />
                                </Box>
                            )}
                        </Grid>

                        {/* Vista Previa de Markdown */}
                        {formData.content && (
                            <Grid item xs={12}>
                                <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        📝 Vista Previa del Markdown
                                    </Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Box sx={{
                                        '& h1': { fontSize: '2rem', fontWeight: 'bold', mt: 2, mb: 1 },
                                        '& h2': { fontSize: '1.5rem', fontWeight: 'bold', mt: 2, mb: 1 },
                                        '& h3': { fontSize: '1.25rem', fontWeight: 'bold', mt: 1.5, mb: 0.5 },
                                        '& p': { mb: 1.5 },
                                        '& ul, & ol': { mb: 1.5, pl: 3 },
                                        '& code': {
                                            backgroundColor: 'rgba(110, 118, 129, 0.1)',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontFamily: 'monospace'
                                        },
                                        '& pre': {
                                            backgroundColor: '#0d1117',
                                            padding: 2,
                                            borderRadius: 1,
                                            overflow: 'auto',
                                            mb: 2
                                        },
                                        '& blockquote': {
                                            borderLeft: '4px solid',
                                            borderColor: 'primary.main',
                                            pl: 2,
                                            ml: 0,
                                            fontStyle: 'italic'
                                        },
                                        '& table': { borderCollapse: 'collapse', width: '100%', mb: 2 },
                                        '& th, & td': { border: '1px solid', borderColor: 'divider', padding: 1 },
                                        '& th': { backgroundColor: 'grey.200', fontWeight: 'bold' }
                                    }}>
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {formData.content}
                                        </ReactMarkdown>
                                    </Box>
                                </Paper>
                            </Grid>
                        )}

                        <Grid item xs={12} sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                                variant="outlined"
                                startIcon={<CancelIcon />}
                                onClick={() => navigate('/kb')}
                                disabled={loading}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<SaveIcon />}
                                disabled={loading}
                            >
                                {loading ? 'Guardando...' : 'Guardar Artículo'}
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
        </Container>
    );
};

export default ArticleEditor;
