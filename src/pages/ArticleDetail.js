import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container, Typography, Box, Paper, Button, Chip, Divider,
    CircularProgress, Alert, IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '../context/AuthContext';
import { getArticleById, deleteArticle } from '../services/kbService';
import { FileAttachmentList } from '../components/FileAttachment';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

const ArticleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser, userRole } = useAuth();

    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchArticle = async () => {
            setLoading(true);
            try {
                const data = await getArticleById(id);
                setArticle(data);
            } catch (err) {
                setError("No se pudo cargar el artículo.");
                console.error(err);
            }
            setLoading(false);
        };
        fetchArticle();
    }, [id]);

    const handleDelete = async () => {
        if (window.confirm("¿Estás seguro de eliminar este artículo?")) {
            try {
                await deleteArticle(id);
                navigate('/kb');
            } catch (err) {
                alert("Error al eliminar");
            }
        }
    };

    const handleEdit = () => {
        navigate(`/kb/edit/${id}`);
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ mt: 5 }}>{error}</Alert>;
    if (!article) return <Alert severity="info" sx={{ mt: 5 }}>Artículo no encontrado</Alert>;

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/kb')}
                sx={{ mb: 2 }}
            >
                Volver a la Base de Conocimientos
            </Button>

            <Paper sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                        <Typography variant="caption" color="primary" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                            {article.category || 'General'}
                        </Typography>
                        <Typography variant="h3" component="h1" gutterBottom>
                            {article.title}
                        </Typography>
                    </Box>

                    {['Admin', 'Agente'].includes(userRole) && (
                        <Box>
                            <IconButton onClick={handleEdit} color="primary" aria-label="editar">
                                <EditIcon />
                            </IconButton>
                            <IconButton onClick={handleDelete} color="error" aria-label="eliminar">
                                <DeleteIcon />
                            </IconButton>
                        </Box>
                    )}
                </Box>

                <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                    {article.tags && article.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" />
                    ))}
                </Box>

                <Divider sx={{ mb: 3 }} />

                <Box sx={{
                    typography: 'body1',
                    lineHeight: 1.7,
                    '& h1': { fontSize: '2rem', fontWeight: 'bold', mt: 3, mb: 2 },
                    '& h2': { fontSize: '1.5rem', fontWeight: 'bold', mt: 2.5, mb: 1.5 },
                    '& h3': { fontSize: '1.25rem', fontWeight: 'bold', mt: 2, mb: 1 },
                    '& p': { mb: 2 },
                    '& ul, & ol': { mb: 2, pl: 3 },
                    '& li': { mb: 0.5 },
                    '& code': {
                        backgroundColor: 'rgba(110, 118, 129, 0.1)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontFamily: 'monospace',
                        fontSize: '0.9em'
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
                        fontStyle: 'italic',
                        color: 'text.secondary'
                    },
                    '& img': { maxWidth: '100%', height: 'auto', borderRadius: 1, my: 2 },
                    '& a': { color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
                    '& table': { borderCollapse: 'collapse', width: '100%', mb: 2 },
                    '& th, & td': { border: '1px solid', borderColor: 'divider', padding: 1 },
                    '& th': { backgroundColor: 'grey.100', fontWeight: 'bold' }
                }}>
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                    >
                        {article.content}
                    </ReactMarkdown>
                </Box>

                <Divider sx={{ mt: 4, mb: 2 }} />

                <Typography variant="caption" color="text.secondary">
                    Última actualización: {article.updatedAt ? article.updatedAt.toLocaleString() : 'N/A'}
                </Typography>
            </Paper>

            {/* Archivos Adjuntos */}
            {article.attachments && article.attachments.length > 0 && (
                <Paper sx={{ p: 3, mt: 3 }}>
                    <FileAttachmentList
                        attachments={article.attachments}
                        title="Archivos Adjuntos"
                    />
                </Paper>
            )}
        </Container>
    );
};

export default ArticleDetail;
