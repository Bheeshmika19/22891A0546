import React from 'react';
import UrlShortenerForm from '@/components/UrlShortenerForm';
import { Log } from '@/lib/logging-middleware';
import { ShortenedUrl } from '@/types/url-shortener';

export default function Index() {
  const handleUrlsCreated = (urls: ShortenedUrl[]) => {
    Log('frontend', 'info', 'page', `Successfully created ${urls.length} shortened URLs`);
  };

  return <UrlShortenerForm onUrlsCreated={handleUrlsCreated} />;
}