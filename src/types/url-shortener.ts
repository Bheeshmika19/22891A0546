export interface ShortenedUrl {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  createdAt: Date;
  expiresAt: Date;
  validityMinutes: number;
  clickCount: number;
  clicks: ClickData[];
}

export interface ClickData {
  id: string;
  timestamp: Date;
  source: string;
  location: string;
  userAgent: string;
}

export interface CreateUrlRequest {
  originalUrl: string;
  customShortCode?: string;
  validityMinutes?: number;
}

export interface UrlFormData {
  originalUrl: string;
  customShortCode: string;
  validityMinutes: string;
}