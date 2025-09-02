'use client';

import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Alert,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Chip,
  Stack,
  ThemeProvider,
  CssBaseline,
  IconButton,
  Tooltip,
} from '@mui/material';
import { 
  AutoAwesome as AutoAwesomeIcon,
  Collections as CollectionsIcon,
  ContentCopy as ContentCopyIcon,
} from '@mui/icons-material';
import theme from './theme';

interface ImageData {
  url: string;
  prompt?: string;
  description?: string;
  createdAt?: string;
}

export default function Home() {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [currentDescription, setCurrentDescription] = useState<string>('');
  const [galleryImages, setGalleryImages] = useState<ImageData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [inputPrompt, setInputPrompt] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadGalleryImages();
  }, []);

  const loadGalleryImages = async () => {
    setIsLoadingGallery(true);
    try {
      const response = await fetch('/api/images');
      const data = await response.json();
      if (data.images) {
        setGalleryImages(data.images);
        if (data.images.length > 0 && !currentImage) {
          const firstImage = data.images[0];
          setCurrentImage(firstImage.url);
          setCurrentPrompt(firstImage.prompt || '');
          setCurrentDescription(firstImage.description || '');
        }
      }
    } catch (error) {
      console.error('Failed to load gallery images:', error);
    } finally {
      setIsLoadingGallery(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!inputPrompt.trim()) {
      setError('Please enter a description for the image');
      return;
    }
    
    setError('');
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: inputPrompt }),
      });

      const data = await response.json();
      
      if (response.ok && data.images && data.images.length > 0) {
        const newImageUrl = data.images[0];
        const newImageData: ImageData = {
          url: newImageUrl,
          prompt: data.prompt,
          description: data.description,
          createdAt: new Date().toISOString()
        };
        
        setCurrentImage(newImageUrl);
        setCurrentPrompt(data.prompt || inputPrompt);
        setCurrentDescription(data.description);
        setInputPrompt('');
        
        setGalleryImages(prev => [newImageData, ...prev]);
      } else {
        throw new Error(data.error || 'Failed to generate image');
      }
    } catch (error) {
      console.error('Error generating image:', error);
      setError('Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectImage = (imageData: ImageData) => {
    setCurrentImage(imageData.url);
    setCurrentPrompt(imageData.prompt || '');
    setCurrentDescription(imageData.description || '');
  };

  const copyPromptToClipboard = () => {
    if (currentPrompt) {
      navigator.clipboard.writeText(currentPrompt);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4
      }}>
        <Container maxWidth="xl">
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
              AI Image Generator
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Create amazing images with AI by describing what you want to see
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {/* Left Column - Input Form */}
            <Grid item xs={12} md={5}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AutoAwesomeIcon color="primary" />
                  Create New Image
                </Typography>
                
                <Box component="form" onSubmit={(e) => { e.preventDefault(); handleGenerateImage(); }} sx={{ mt: 3 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Image Description"
                    placeholder="Enter a detailed description of the image you want to create..."
                    value={inputPrompt}
                    onChange={(e) => setInputPrompt(e.target.value)}
                    disabled={isGenerating}
                    error={!!error}
                    helperText={error}
                    sx={{ mb: 2 }}
                  />
                  
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={handleGenerateImage}
                    disabled={isGenerating || !inputPrompt.trim()}
                    startIcon={isGenerating ? <CircularProgress size={20} /> : <AutoAwesomeIcon />}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Image'}
                  </Button>
                </Box>
              </Paper>
            </Grid>

            {/* Right Column - Image Display */}
            <Grid item xs={12} md={7}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom>
                  Generated Image
                </Typography>
                
                {isGenerating ? (
                  <Box
                    sx={{
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'grey.100',
                      borderRadius: 1,
                    }}
                  >
                    <Box textAlign="center">
                      <CircularProgress size={60} />
                      <Typography variant="body1" sx={{ mt: 2 }}>
                        Generating your image...
                      </Typography>
                    </Box>
                  </Box>
                ) : currentImage ? (
                  <Box>
                    <Box
                      sx={{
                        aspectRatio: '1',
                        position: 'relative',
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      <img
                        src={currentImage}
                        alt="Generated image"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                        }}
                      />
                    </Box>
                    
                    {currentPrompt && (
                      <Card variant="outlined" sx={{ mb: 2, bgcolor: 'primary.50' }}>
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Box flex={1}>
                              <Typography variant="caption" color="primary.main" fontWeight="bold">
                                Prompt:
                              </Typography>
                              <Typography variant="body2">
                                {currentPrompt}
                              </Typography>
                            </Box>
                            <Tooltip title="Copy prompt">
                              <IconButton size="small" onClick={copyPromptToClipboard}>
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </CardContent>
                      </Card>
                    )}
                    
                    {currentDescription && (
                      <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
                        <CardContent>
                          <Typography variant="caption" color="text.secondary" fontWeight="bold">
                            AI Description:
                          </Typography>
                          <Typography variant="body2" sx={{ maxHeight: 100, overflow: 'auto' }}>
                            {currentDescription}
                          </Typography>
                        </CardContent>
                      </Card>
                    )}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'grey.100',
                      borderRadius: 1,
                    }}
                  >
                    <Typography color="text.secondary">
                      Your generated image will appear here
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Gallery Section */}
          <Paper elevation={3} sx={{ mt: 4, p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CollectionsIcon color="primary" />
              Generated Images Gallery
            </Typography>
            
            {isLoadingGallery ? (
              <Box display="flex" justifyContent="center" py={8}>
                <CircularProgress />
              </Box>
            ) : galleryImages.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Typography color="text.secondary">
                  No images generated yet. Create your first image above!
                </Typography>
              </Box>
            ) : (
              <ImageList cols={5} gap={16} sx={{ mt: 2 }}>
                {galleryImages.map((imageData, index) => (
                  <ImageListItem
                    key={imageData.url}
                    sx={{
                      cursor: 'pointer',
                      border: currentImage === imageData.url ? 2 : 0,
                      borderColor: 'primary.main',
                      borderRadius: 1,
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        transition: 'transform 0.2s',
                      },
                    }}
                    onClick={() => handleSelectImage(imageData)}
                  >
                    <img
                      src={imageData.url}
                      alt={`Generated image ${index + 1}`}
                      loading="lazy"
                      style={{
                        aspectRatio: '1',
                        objectFit: 'cover',
                      }}
                    />
                    {imageData.prompt && (
                      <ImageListItemBar
                        title={imageData.prompt}
                        sx={{
                          '& .MuiImageListItemBar-title': {
                            fontSize: '0.75rem',
                            lineHeight: 1.2,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          },
                        }}
                      />
                    )}
                  </ImageListItem>
                ))}
              </ImageList>
            )}
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}