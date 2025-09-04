import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Alert,
  Container,
  Grid,
  IconButton,
  Fade,
  Grow
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Analytics as AnalyticsIcon,
  Refresh as RefreshIcon,
  CleaningServices as CleanupIcon,
  ContentCopy as CopyIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import { ShortenedUrl } from '@/types/url-shortener';
import UrlShortenerService from '@/lib/url-shortener-service';
import { Log } from '@/lib/logging-middleware';

export default function StatisticsPage() {
  const [urls, setUrls] = useState<ShortenedUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [cleanupCount, setCleanupCount] = useState<number | null>(null);

  const urlService = UrlShortenerService.getInstance();

  const loadUrls = async () => {
    try {
      Log('frontend', 'info', 'page', 'Loading URL statistics');
      setLoading(true);
      const allUrls = await urlService.getAllUrls();
      setUrls(allUrls);
      Log('frontend', 'info', 'page', `Loaded ${allUrls.length} URLs for statistics`);
    } catch (error) {
      Log('frontend', 'error', 'page', `Failed to load URL statistics: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const cleanupExpiredUrls = async () => {
    try {
      Log('frontend', 'info', 'page', 'Starting cleanup of expired URLs');
      const deletedCount = await urlService.deleteExpiredUrls();
      setCleanupCount(deletedCount);
      await loadUrls();
    } catch (error) {
      Log('frontend', 'error', 'page', `Failed to cleanup expired URLs: ${error}`);
    }
  };

  useEffect(() => {
    loadUrls();
  }, []);

  const isExpired = (url: ShortenedUrl) => {
    return new Date() > url.expiresAt;
  };

  const getStatusChip = (url: ShortenedUrl) => {
    if (isExpired(url)) {
      return <Chip label="Expired" color="error" size="small" variant="filled" />;
    }
    return <Chip label="Active" color="success" size="small" variant="filled" />;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    Log('frontend', 'debug', 'page', 'Copied URL to clipboard from statistics');
  };

  const totalClicks = urls.reduce((sum, url) => sum + url.clickCount, 0);
  const activeUrls = urls.filter(url => !isExpired(url)).length;
  const expiredUrls = urls.filter(url => isExpired(url)).length;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5">Loading statistics...</Typography>
        </Box>
      </Container>
    );
  }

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
            <AnalyticsIcon sx={{ fontSize: 40 }} />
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
          URL Statistics
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Track your shortened URLs performance and analytics
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Grow in={true} timeout={300}>
            <Card sx={{ 
              borderRadius: 3, 
              background: 'linear-gradient(135deg, #1976d2, #42a5f5)',
              color: 'white',
              boxShadow: '0 8px 32px rgba(25, 118, 210, 0.3)'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <LinkIcon sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {urls.length}
                </Typography>
                <Typography variant="body1">Total URLs</Typography>
              </CardContent>
            </Card>
          </Grow>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Grow in={true} timeout={400}>
            <Card sx={{ 
              borderRadius: 3, 
              background: 'linear-gradient(135deg, #2e7d32, #4caf50)',
              color: 'white',
              boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <ViewIcon sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {activeUrls}
                </Typography>
                <Typography variant="body1">Active URLs</Typography>
              </CardContent>
            </Card>
          </Grow>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Grow in={true} timeout={500}>
            <Card sx={{ 
              borderRadius: 3, 
              background: 'linear-gradient(135deg, #d32f2f, #f44336)',
              color: 'white',
              boxShadow: '0 8px 32px rgba(244, 67, 54, 0.3)'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <ScheduleIcon sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {expiredUrls}
                </Typography>
                <Typography variant="body1">Expired URLs</Typography>
              </CardContent>
            </Card>
          </Grow>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Grow in={true} timeout={600}>
            <Card sx={{ 
              borderRadius: 3, 
              background: 'linear-gradient(135deg, #7b1fa2, #9c27b0)',
              color: 'white',
              boxShadow: '0 8px 32px rgba(156, 39, 176, 0.3)'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <TrendingIcon sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {totalClicks}
                </Typography>
                <Typography variant="body1">Total Clicks</Typography>
              </CardContent>
            </Card>
          </Grow>
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={loadUrls}
              sx={{ borderRadius: 3, px: 3 }}
            >
              Refresh Data
            </Button>
            <Button
              variant="outlined"
              color="warning"
              startIcon={<CleanupIcon />}
              onClick={cleanupExpiredUrls}
              sx={{ borderRadius: 3, px: 3 }}
            >
              Cleanup Expired
            </Button>
          </Box>

          {cleanupCount !== null && (
            <Fade in={true}>
              <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                🧹 Cleaned up {cleanupCount} expired URL{cleanupCount !== 1 ? 's' : ''}
              </Alert>
            </Fade>
          )}
        </CardContent>
      </Card>

      {/* URLs List */}
      {urls.length === 0 ? (
        <Card sx={{ borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <AnalyticsIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" color="text.secondary" gutterBottom>
              No URLs Found
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create some shortened URLs to see statistics here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        urls.map((url, index) => (
          <Grow in={true} key={url.id} timeout={300 * (index + 1)}>
            <Card sx={{ 
              mb: 3, 
              borderRadius: 3, 
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              border: '1px solid',
              borderColor: isExpired(url) ? 'error.light' : 'success.light',
              bgcolor: isExpired(url) ? 'error.50' : 'success.50'
            }}>
              <CardContent sx={{ p: 0 }}>
                <Accordion sx={{ boxShadow: 'none', bgcolor: 'transparent' }}>
                  <AccordionSummary 
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ px: 3, py: 2 }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                            {url.shortCode}
                          </Typography>
                          {getStatusChip(url)}
                          <IconButton 
                            size="small" 
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(url.shortUrl);
                            }}
                            sx={{ ml: 'auto' }}
                          >
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                          {url.originalUrl}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right', minWidth: 120 }}>
                        <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
                          {url.clickCount}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          clicks
                        </Typography>
                      </Box>
                    </Box>
                  </AccordionSummary>
                  
                  <AccordionDetails sx={{ px: 3, pb: 3 }}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                            URL Details
                          </Typography>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" color="text.secondary">Short URL:</Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                              {url.shortUrl}
                            </Typography>
                          </Box>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" color="text.secondary">Created:</Typography>
                            <Typography variant="body2">{formatDate(url.createdAt)}</Typography>
                          </Box>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" color="text.secondary">Expires:</Typography>
                            <Typography variant="body2">{formatDate(url.expiresAt)}</Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Validity:</Typography>
                            <Typography variant="body2">{url.validityMinutes} minutes</Typography>
                          </Box>
                        </Paper>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                            Click Analytics ({url.clicks.length} clicks)
                          </Typography>
                          {url.clicks.length === 0 ? (
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                              No clicks recorded yet
                            </Typography>
                          ) : (
                            <TableContainer sx={{ maxHeight: 200 }}>
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Time</TableCell>
                                    <TableCell>Source</TableCell>
                                    <TableCell>Location</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {url.clicks.slice(-5).reverse().map((click) => (
                                    <TableRow key={click.id}>
                                      <TableCell>
                                        <Typography variant="caption">
                                          {formatDate(click.timestamp)}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="caption">
                                          {click.source || 'Direct'}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="caption">
                                          {click.location}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          )}
                        </Paper>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grow>
        ))
      )}
    </Container>
  );
}