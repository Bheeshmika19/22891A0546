import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  Chip,
  IconButton,
  Divider,
  Paper,
  Container,
  Fade,
  Grow
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  Link as LinkIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  Language as UrlIcon
} from '@mui/icons-material';
import { UrlFormData, ShortenedUrl } from '@/types/url-shortener';
import UrlShortenerService from '@/lib/url-shortener-service';
import { Log } from '@/lib/logging-middleware';

interface Props {
  onUrlsCreated: (urls: ShortenedUrl[]) => void;
}

export default function UrlShortenerForm({ onUrlsCreated }: Props) {
  const [forms, setForms] = useState<UrlFormData[]>([
    { originalUrl: '', customShortCode: '', validityMinutes: '' }
  ]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [results, setResults] = useState<ShortenedUrl[]>([]);
  const [copiedUrls, setCopiedUrls] = useState<Set<string>>(new Set());

  const urlService = UrlShortenerService.getInstance();

  const addForm = () => {
    if (forms.length < 5) {
      setForms([...forms, { originalUrl: '', customShortCode: '', validityMinutes: '' }]);
      Log('frontend', 'debug', 'component', 'Added new URL form');
    }
  };

  const removeForm = (index: number) => {
    if (forms.length > 1) {
      const newForms = forms.filter((_, i) => i !== index);
      setForms(newForms);
      Log('frontend', 'debug', 'component', `Removed URL form at index ${index}`);
    }
  };

  const updateForm = (index: number, field: keyof UrlFormData, value: string) => {
    const newForms = [...forms];
    newForms[index] = { ...newForms[index], [field]: value };
    setForms(newForms);
  };

  const validateForm = (form: UrlFormData, index: number): string | null => {
    if (!form.originalUrl.trim()) {
      return `URL ${index + 1}: Original URL is required`;
    }

    try {
      new URL(form.originalUrl);
    } catch {
      return `URL ${index + 1}: Invalid URL format`;
    }

    if (form.validityMinutes && (isNaN(Number(form.validityMinutes)) || Number(form.validityMinutes) <= 0)) {
      return `URL ${index + 1}: Validity must be a positive number`;
    }

    if (form.customShortCode && !/^[a-zA-Z0-9]{1,20}$/.test(form.customShortCode)) {
      return `URL ${index + 1}: Shortcode must be alphanumeric (1-20 characters)`;
    }

    return null;
  };

  const handleSubmit = async () => {
    Log('frontend', 'info', 'component', 'Starting URL shortening process');
    setLoading(true);
    setErrors([]);
    setResults([]);

    try {
      // Validate all forms
      const validationErrors: string[] = [];
      forms.forEach((form, index) => {
        if (form.originalUrl.trim()) {
          const error = validateForm(form, index);
          if (error) validationErrors.push(error);
        }
      });

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        Log('frontend', 'warn', 'component', `Validation failed: ${validationErrors.length} errors`);
        return;
      }

      // Filter out empty forms
      const validForms = forms.filter(form => form.originalUrl.trim());
      if (validForms.length === 0) {
        setErrors(['Please provide at least one URL to shorten']);
        return;
      }

      // Create shortened URLs
      const createdUrls: ShortenedUrl[] = [];
      for (const form of validForms) {
        try {
          const shortenedUrl = await urlService.createShortenedUrl({
            originalUrl: form.originalUrl,
            customShortCode: form.customShortCode || undefined,
            validityMinutes: form.validityMinutes ? Number(form.validityMinutes) : undefined
          });
          createdUrls.push(shortenedUrl);
        } catch (error) {
          validationErrors.push(`Failed to create URL for ${form.originalUrl}: ${error}`);
        }
      }

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
      }

      if (createdUrls.length > 0) {
        setResults(createdUrls);
        onUrlsCreated(createdUrls);
        Log('frontend', 'info', 'component', `Successfully created ${createdUrls.length} shortened URLs`);
        
        // Reset forms
        setForms([{ originalUrl: '', customShortCode: '', validityMinutes: '' }]);
      }

    } catch (error) {
      Log('frontend', 'error', 'component', `URL shortening failed: ${error}`);
      setErrors([`An unexpected error occurred: ${error}`]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrls(prev => new Set([...prev, text]));
      setTimeout(() => {
        setCopiedUrls(prev => {
          const newSet = new Set(prev);
          newSet.delete(text);
          return newSet;
        });
      }, 2000);
      Log('frontend', 'debug', 'component', 'Copied URL to clipboard');
    } catch (error) {
      Log('frontend', 'error', 'component', 'Failed to copy URL to clipboard');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero Section */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Box sx={{ 
            p: 2, 
            borderRadius: '50%', 
            bgcolor: 'primary.main',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <LinkIcon sx={{ fontSize: 40 }} />
          </Box>
        </Box>
        <Typography variant="h2" component="h1" gutterBottom sx={{ 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 2
        }}>
          URL Shortener
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Transform long URLs into short, shareable links with custom codes and analytics
        </Typography>
      </Box>

      {/* Error Display */}
      {errors.length > 0 && (
        <Fade in={true}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        </Fade>
      )}

      {/* URL Forms */}
      <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            Create Shortened URLs
          </Typography>
          
          <Box sx={{ mb: 4 }}>
            {forms.map((form, index) => (
              <Grow in={true} key={index} timeout={300 * (index + 1)}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    mb: 3, 
                    p: 3, 
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': {
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <UrlIcon color="primary" />
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        URL {index + 1}
                      </Typography>
                    </Box>
                    {forms.length > 1 && (
                      <IconButton 
                        onClick={() => removeForm(index)} 
                        color="error" 
                        size="small"
                        sx={{ 
                          '&:hover': { 
                            bgcolor: 'error.light',
                            color: 'white'
                          } 
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>

                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Original URL"
                        placeholder="https://example.com/very/long/url/path"
                        value={form.originalUrl}
                        onChange={(e) => updateForm(index, 'originalUrl', e.target.value)}
                        required
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Custom Shortcode (Optional)"
                        placeholder="mylink"
                        value={form.customShortCode}
                        onChange={(e) => updateForm(index, 'customShortCode', e.target.value)}
                        helperText="Alphanumeric only, 1-20 characters"
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Validity (Minutes)"
                        placeholder="30"
                        type="number"
                        value={form.validityMinutes}
                        onChange={(e) => updateForm(index, 'validityMinutes', e.target.value)}
                        helperText="Default: 30 minutes"
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grow>
            ))}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4 }}>
              {forms.length < 5 && (
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addForm}
                  sx={{ 
                    borderRadius: 3,
                    px: 3,
                    py: 1.5,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                    }
                  }}
                >
                  Add Another URL
                </Button>
              )}
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                size="large"
                sx={{ 
                  borderRadius: 3,
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  boxShadow: '0 4px 14px rgba(25, 118, 210, 0.4)',
                  '&:hover': {
                    boxShadow: '0 6px 20px rgba(25, 118, 210, 0.6)',
                  }
                }}
              >
                {loading ? 'Creating...' : 'Shorten URLs'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Results Section */}
      {results.length > 0 && (
        <Fade in={true}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
                🎉 Your Shortened URLs
              </Typography>
              {results.map((url, index) => (
                <Grow in={true} key={url.id} timeout={300 * (index + 1)}>
                  <Paper 
                    elevation={1} 
                    sx={{ 
                      mb: 2, 
                      p: 3, 
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'success.light',
                      bgcolor: 'success.50'
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={8}>
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                          Original URL:
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2, wordBreak: 'break-all', opacity: 0.8 }}>
                          {url.originalUrl}
                        </Typography>
                        
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                          Shortened URL:
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <Typography 
                            variant="h6" 
                            color="primary" 
                            sx={{ 
                              fontWeight: 'bold',
                              fontFamily: 'monospace',
                              bgcolor: 'white',
                              px: 2,
                              py: 1,
                              borderRadius: 1,
                              border: '2px solid',
                              borderColor: 'primary.main'
                            }}
                          >
                            {url.shortUrl}
                          </Typography>
                          <IconButton 
                            onClick={() => copyToClipboard(url.shortUrl)}
                            color="primary"
                            sx={{
                              bgcolor: copiedUrls.has(url.shortUrl) ? 'success.main' : 'primary.main',
                              color: 'white',
                              '&:hover': {
                                bgcolor: copiedUrls.has(url.shortUrl) ? 'success.dark' : 'primary.dark',
                              }
                            }}
                          >
                            {copiedUrls.has(url.shortUrl) ? <CheckIcon /> : <CopyIcon />}
                          </IconButton>
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Chip 
                            icon={<ScheduleIcon />}
                            label={`Expires: ${url.expiresAt.toLocaleString()}`} 
                            size="small" 
                            color="warning"
                            variant="outlined"
                          />
                          <Chip 
                            label={`Valid for: ${url.validityMinutes} min`} 
                            size="small" 
                            color="primary"
                          />
                        </Box>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grow>
              ))}
            </CardContent>
          </Card>
        </Fade>
      )}
    </Container>
  );
}