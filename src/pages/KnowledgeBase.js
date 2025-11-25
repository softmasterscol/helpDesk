import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container, Typography, Box, TextField, Card, CardContent,
    CardActionArea, Chip, Button, CircularProgress, InputAdornment,
    Fab, Paper, Grid
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import ArticleIcon from '@mui/icons-material/Article';
import { useAuth } from '../context/AuthContext';
import { getArticles } from '../services/kbService';

const KnowledgeBase = () => {
    const { currentUser, userRole } = useAuth();
    const navigate = useNavigate();

    const [articles, setArticles] = useState([]);
    const [filteredArticles, setFilteredArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!currentUser?.orgId) return;

        const fetchArticles = async () => {
            setLoading(true);
            try {
                const data = await getArticles(currentUser.orgId);
                setArticles(data);
                setFilteredArticles(data);
            } catch (error) {
                console.error("Error cargando KB:", error);
            }
            setLoading(false);
        };

        fetchArticles();
    }, [currentUser]);

    // Filtrado en tiempo real
    useEffect(() => {
        const lowerTerm = searchTerm.toLowerCase();
        const filtered = articles.filter(article =>
            article.title.toLowerCase().includes(lowerTerm) ||
            article.content.toLowerCase().includes(lowerTerm) ||
            (article.tags && article.tags.some(tag => tag.toLowerCase().includes(lowerTerm)))
        );
        setFilteredArticles(filtered);
    }, [searchTerm, articles]);

    const handleArticleClick = (id) => {
        navigate(`/kb/${id}`);
    };

    const handleCreateClick = () => {
        navigate('/kb/new');
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Base de Conocimientos
                </Typography>

                {['Admin', 'Agente'].includes(userRole) && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleCreateClick}
                    >
                        Nuevo Artículo
                    </Button>
                )}
            </Box>

            {/* Barra de Búsqueda */}
            <Paper sx={{ p: 2, mb: 4 }} elevation={2}>
                <TextField
                    fullWidth
                    placeholder="Buscar artículos por título, contenido o etiquetas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" />
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                />
            </Paper>

            {/* Lista de Artículos */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {filteredArticles.length > 0 ? (
                        filteredArticles.map((article) => (
                            <Grid item xs={12} sm={6} md={4} key={article.id}>
                                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                    <CardActionArea onClick={() => handleArticleClick(article.id)} sx={{ flexGrow: 1 }}>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                                <ArticleIcon color="primary" sx={{ mr: 1 }} />
                                                <Typography variant="caption" color="text.secondary">
                                                    {article.category || 'General'}
                                                </Typography>
                                            </Box>

                                            <Typography variant="h6" component="div" gutterBottom>
                                                {article.title}
                                            </Typography>

                                            <Typography variant="body2" color="text.secondary" sx={{
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 3,
                                                WebkitBoxOrient: 'vertical',
                                                mb: 2
                                            }}>
                                                {article.content.replace(/[#*`]/g, '')}
                                            </Typography>

                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {article.tags && article.tags.map((tag, index) => (
                                                    <Chip key={index} label={tag} size="small" variant="outlined" />
                                                ))}
                                            </Box>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        ))
                    ) : (
                        <Grid item xs={12}>
                            <Typography variant="body1" align="center" color="text.secondary" sx={{ mt: 4 }}>
                                No se encontraron artículos.
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            )}
        </Container>
    );
};

export default KnowledgeBase;
