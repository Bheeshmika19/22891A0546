import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Link as LinkIcon, Analytics as AnalyticsIcon, Home as HomeIcon } from '@mui/icons-material';

export default function Navigation() {
  const location = useLocation();

  return (
    <AppBar 
      position="static" 
      sx={{ 
        mb: 0,
        background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)'
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
            <Box sx={{ 
              p: 1, 
              borderRadius: 2, 
              bgcolor: 'rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <LinkIcon sx={{ fontSize: 28 }} />
            </Box>
            <Typography variant="h5" component="div" sx={{ fontWeight: 700 }}>
              URL Shortener
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              component={RouterLink}
              to="/"
              startIcon={<HomeIcon />}
              sx={{ 
                borderRadius: 3,
                px: 3,
                py: 1,
                fontWeight: 600,
                bgcolor: location.pathname === '/' ? 'rgba(255,255,255,0.2)' : 'transparent',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Shorten URLs
            </Button>
            <Button
              color="inherit"
              component={RouterLink}
              to="/statistics"
              startIcon={<AnalyticsIcon />}
              sx={{ 
                borderRadius: 3,
                px: 3,
                py: 1,
                fontWeight: 600,
                bgcolor: location.pathname === '/statistics' ? 'rgba(255,255,255,0.2)' : 'transparent',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Statistics
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}