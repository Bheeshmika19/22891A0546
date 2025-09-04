import axios from 'axios';
import { LOGGING_CONFIG } from '@/config/logging-config';
import { AuthRequest, AuthResponse, RegistrationRequest, RegistrationResponse } from '@/types/logging';

class AuthService {
  private static instance: AuthService;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;
  private clientID: string | null = null;
  private clientSecret: string | null = null;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async register(registrationData: RegistrationRequest): Promise<RegistrationResponse> {
    try {
      const response = await axios.post<RegistrationResponse>(
        `${LOGGING_CONFIG.BASE_URL}${LOGGING_CONFIG.ENDPOINTS.REGISTER}`,
        registrationData
      );
      
      // Store credentials for future authentication
      this.clientID = response.data.clientID;
      this.clientSecret = response.data.clientSecret;
      
      return response.data;
    } catch (error) {
      console.error('Registration failed:', error);
      throw new Error('Failed to register with the test server');
    }
  }

  async authenticate(authData: AuthRequest): Promise<string> {
    try {
      const response = await axios.post<AuthResponse>(
        `${LOGGING_CONFIG.BASE_URL}${LOGGING_CONFIG.ENDPOINTS.AUTH}`,
        authData
      );
      
      this.accessToken = response.data.access_token;
      this.tokenExpiry = response.data.expires_in;
      
      return this.accessToken;
    } catch (error) {
      console.error('Authentication failed:', error);
      throw new Error('Failed to authenticate with the test server');
    }
  }

  async getValidToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry * 1000) {
      return this.accessToken;
    }

    // If no credentials, try to use demo credentials for demonstration
    if (!this.clientID || !this.clientSecret) {
      // In a real implementation, you would prompt user for registration
      // For demo purposes, we'll simulate having credentials
      this.clientID = 'demo-client-id';
      this.clientSecret = 'demo-client-secret';
    }

    // Authenticate to get new token
    const authData: AuthRequest = {
      ...LOGGING_CONFIG.DEMO_CREDENTIALS,
      clientID: this.clientID,
      clientSecret: this.clientSecret
    };

    return await this.authenticate(authData);
  }

  setCredentials(clientID: string, clientSecret: string) {
    this.clientID = clientID;
    this.clientSecret = clientSecret;
  }

  clearCredentials() {
    this.accessToken = null;
    this.tokenExpiry = null;
    this.clientID = null;
    this.clientSecret = null;
  }
}

export default AuthService;