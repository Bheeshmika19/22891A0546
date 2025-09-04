import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Container } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navigation from './components/Navigation';
import UrlShortenerForm from './components/UrlShortenerForm';
import StatisticsPage from './components/StatisticsPage';
import RedirectHandler from './components/RedirectHandler';
import { Log } from './lib/logging-middleware';
import { ShortenedUrl } from './types/url-shortener';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const queryClient = new QueryClient();

function App() {
  React.useEffect(() => {
    Log('frontend', 'info', 'component', 'URL Shortener application initialized');
  }, []);

  const handleUrlsCreated = (urls: ShortenedUrl[]) => {
    Log('frontend', 'info', 'component', `Created ${urls.length} new shortened URLs`);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <div className="App">
            <Navigation />
            <Container maxWidth="lg">
              <Routes>
                <Route 
                  path="/" 
                  element={<UrlShortenerForm onUrlsCreated={handleUrlsCreated} />} 
                />
                <Route 
                  path="/statistics" 
                  element={<StatisticsPage />} 
                />
                <Route 
                  path="/:shortCode" 
                  element={<RedirectHandler />} 
                />
              </Routes>
            </Container>
          </div>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;