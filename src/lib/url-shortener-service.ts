import { ShortenedUrl, CreateUrlRequest, ClickData } from '@/types/url-shortener';
import { Log } from './logging-middleware';

interface StoredUrlData {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  createdAt: string;
  expiresAt: string;
  validityMinutes: number;
  clickCount: number;
  clicks: Array<{
    id: string;
    timestamp: string;
    source: string;
    location: string;
    userAgent: string;
  }>;
}

class UrlShortenerService {
  private static instance: UrlShortenerService;
  private urls: Map<string, ShortenedUrl> = new Map();
  private readonly STORAGE_KEY = 'shortened_urls';

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): UrlShortenerService {
    if (!UrlShortenerService.instance) {
      UrlShortenerService.instance = new UrlShortenerService();
    }
    return UrlShortenerService.instance;
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data: StoredUrlData[] = JSON.parse(stored);
        this.urls = new Map(
          data.map((url) => [
            url.shortCode,
            {
              ...url,
              createdAt: new Date(url.createdAt),
              expiresAt: new Date(url.expiresAt),
              clicks: url.clicks.map((click) => ({
                ...click,
                timestamp: new Date(click.timestamp)
              }))
            }
          ])
        );
        Log('frontend', 'info', 'utils', `Loaded ${this.urls.size} URLs from storage`);
      }
    } catch (error) {
      Log('frontend', 'error', 'utils', `Failed to load URLs from storage: ${error}`);
    }
  }

  private saveToStorage() {
    try {
      const data = Array.from(this.urls.values());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      Log('frontend', 'debug', 'utils', `Saved ${data.length} URLs to storage`);
    } catch (error) {
      Log('frontend', 'error', 'utils', `Failed to save URLs to storage: ${error}`);
    }
  }

  private generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private isValidShortCode(shortCode: string): boolean {
    return /^[a-zA-Z0-9]{1,20}$/.test(shortCode);
  }

  async createShortenedUrl(request: CreateUrlRequest): Promise<ShortenedUrl> {
    Log('frontend', 'info', 'api', `Creating shortened URL for: ${request.originalUrl}`);

    // Validate original URL
    if (!this.isValidUrl(request.originalUrl)) {
      Log('frontend', 'error', 'api', 'Invalid URL format provided');
      throw new Error('Invalid URL format');
    }

    // Generate or validate short code
    let shortCode = request.customShortCode;
    if (shortCode) {
      if (!this.isValidShortCode(shortCode)) {
        Log('frontend', 'error', 'api', `Invalid custom shortcode: ${shortCode}`);
        throw new Error('Invalid shortcode format. Use alphanumeric characters only (1-20 chars)');
      }
      if (this.urls.has(shortCode)) {
        Log('frontend', 'error', 'api', `Shortcode already exists: ${shortCode}`);
        throw new Error('Shortcode already exists. Please choose a different one.');
      }
    } else {
      // Generate unique short code
      do {
        shortCode = this.generateShortCode();
      } while (this.urls.has(shortCode));
      Log('frontend', 'debug', 'api', `Generated shortcode: ${shortCode}`);
    }

    // Set validity
    const validityMinutes = request.validityMinutes || 30;
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + validityMinutes * 60 * 1000);

    const shortenedUrl: ShortenedUrl = {
      id: Date.now().toString(),
      originalUrl: request.originalUrl,
      shortCode,
      shortUrl: `http://localhost:3000/${shortCode}`,
      createdAt,
      expiresAt,
      validityMinutes,
      clickCount: 0,
      clicks: []
    };

    this.urls.set(shortCode, shortenedUrl);
    this.saveToStorage();

    Log('frontend', 'info', 'api', `Successfully created shortened URL: ${shortenedUrl.shortUrl}`);
    return shortenedUrl;
  }

  async getAllUrls(): Promise<ShortenedUrl[]> {
    Log('frontend', 'debug', 'api', 'Fetching all shortened URLs');
    return Array.from(this.urls.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getUrlByShortCode(shortCode: string): Promise<ShortenedUrl | null> {
    Log('frontend', 'debug', 'api', `Looking up shortcode: ${shortCode}`);
    return this.urls.get(shortCode) || null;
  }

  async recordClick(shortCode: string): Promise<void> {
    const url = this.urls.get(shortCode);
    if (!url) {
      Log('frontend', 'error', 'api', `Shortcode not found for click tracking: ${shortCode}`);
      return;
    }

    // Check if URL has expired
    if (new Date() > url.expiresAt) {
      Log('frontend', 'warn', 'api', `Attempted to access expired URL: ${shortCode}`);
      throw new Error('This shortened URL has expired');
    }

    const clickData: ClickData = {
      id: Date.now().toString(),
      timestamp: new Date(),
      source: document.referrer || 'Direct',
      location: 'Local', // In a real app, this would be determined by IP geolocation
      userAgent: navigator.userAgent
    };

    url.clicks.push(clickData);
    url.clickCount++;

    this.urls.set(shortCode, url);
    this.saveToStorage();

    Log('frontend', 'info', 'api', `Recorded click for shortcode: ${shortCode}`);
  }

  async deleteExpiredUrls(): Promise<number> {
    const now = new Date();
    let deletedCount = 0;

    for (const [shortCode, url] of this.urls.entries()) {
      if (now > url.expiresAt) {
        this.urls.delete(shortCode);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
      this.saveToStorage();
      Log('frontend', 'info', 'utils', `Cleaned up ${deletedCount} expired URLs`);
    }

    return deletedCount;
  }
}

export default UrlShortenerService;