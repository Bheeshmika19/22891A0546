import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Box, Typography, CircularProgress, Alert, Button } from '@mui/material';
import UrlShortenerService from '@/lib/url-shortener-service';
import { Log } from '@/lib/logging-middleware';

export default function RedirectHandler() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(3);

  const urlService = UrlShortenerService.getInstance();

  useEffect(() => {
    const handleRedirect = async () => {
      if (!shortCode) {
        setError('Invalid short code');
        setLoading(false);
        return;
      }

      try {
        Log('frontend', 'info', 'page', `Processing redirect for shortcode: ${shortCode}`);
        
        const url = await urlService.getUrlByShortCode(shortCode);
        if (!url) {
          Log('frontend', 'warn', 'page', `Shortcode not found: ${shortCode}`);
          setError('Short URL not found');
          setLoading(false);
          return;
        }

        // Check if URL has expired
        if (new Date() > url.expiresAt) {
          Log('frontend', 'warn', 'page', `Attempted to access expired URL: ${shortCode}`);
          setError('This shortened URL has expired');
          setLoading(false);
          return;
        }

        // Record the click
        await urlService.recordClick(shortCode);
        
        setRedirectUrl(url.originalUrl);
        setLoading(false);

        // Start countdown
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              window.location.href = url.originalUrl;
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        return () => clearInterval(timer);

      } catch (error) {
        Log('frontend', 'error', 'page', `Redirect failed for shortcode ${shortCode}: ${error}`);
        setError(error instanceof Error ? error.message : 'An error occurred');
        setLoading(false);
      }
    };

    handleRedirect();
  }, [shortCode]);

  const handleManualRedirect = () => {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '50vh',
        gap: 2 
      }}>
        <CircularProgress />
        <Typography>Processing redirect...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '50vh',
        gap: 2,
        p: 3
      }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => window.location.href = '/'}>
          Go Home
        </Button>
      </Box>
    );
  }

  if (redirectUrl) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '50vh',
        gap: 2,
        p: 3,
        textAlign: 'center'
      }}>
        <Typography variant="h5" gutterBottom>
          Redirecting...
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          You will be redirected to:
        </Typography>
        <Typography variant="body2" sx={{ 
          wordBreak: 'break-all', 
          maxWidth: '80%',
          p: 2,
          bgcolor: 'grey.100',
          borderRadius: 1
        }}>
          {redirectUrl}
        </Typography>
        <Typography variant="h3" color="primary" sx={{ my: 2 }}>
          {countdown}
        </Typography>
        <Button variant="contained" onClick={handleManualRedirect}>
          Go Now
        </Button>
      </Box>
    );
  }

  return <Navigate to="/" replace />;
}