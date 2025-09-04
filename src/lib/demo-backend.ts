import { Log } from './logging-middleware';

/**
 * Demo Backend Service - Simulates backend operations with integrated logging
 * This demonstrates how the logging middleware would be used in a real backend application
 */
export class DemoBackendService {
  
  async simulateUserRegistration(userData: { email: string; name: string }) {
    await Log('backend', 'info', 'handler', 'User registration request received');
    
    try {
      // Simulate validation
      if (!userData.email || !userData.name) {
        await Log('backend', 'error', 'handler', 'Invalid user data: missing required fields');
        throw new Error('Missing required fields');
      }
      
      await Log('backend', 'debug', 'handler', `Validating user data for email: ${userData.email}`);
      
      // Simulate database operation
      await Log('backend', 'info', 'db', 'Attempting to create user record');
      await this.simulateDelay(1000);
      
      // Simulate successful creation
      await Log('backend', 'info', 'db', 'User record created successfully');
      await Log('backend', 'info', 'handler', 'User registration completed successfully');
      
      return { success: true, userId: 'user_123' };
    } catch (error) {
      await Log('backend', 'error', 'handler', `User registration failed: ${error}`);
      throw error;
    }
  }

  async simulateDataProcessing() {
    await Log('backend', 'info', 'service', 'Starting data processing job');
    
    try {
      // Simulate cache check
      await Log('backend', 'debug', 'cache', 'Checking cache for processed data');
      await this.simulateDelay(500);
      
      // Simulate cache miss
      await Log('backend', 'info', 'cache', 'Cache miss - proceeding with data processing');
      
      // Simulate database query
      await Log('backend', 'info', 'repository', 'Fetching raw data from database');
      await this.simulateDelay(800);
      
      // Simulate processing
      await Log('backend', 'info', 'service', 'Processing data transformation');
      await this.simulateDelay(1200);
      
      // Simulate cache update
      await Log('backend', 'info', 'cache', 'Updating cache with processed data');
      
      await Log('backend', 'info', 'service', 'Data processing completed successfully');
      
      return { success: true, recordsProcessed: 150 };
    } catch (error) {
      await Log('backend', 'error', 'service', `Data processing failed: ${error}`);
      throw error;
    }
  }

  async simulateDatabaseError() {
    await Log('backend', 'info', 'controller', 'Processing database operation request');
    
    try {
      await Log('backend', 'debug', 'db', 'Establishing database connection');
      await this.simulateDelay(300);
      
      // Simulate connection failure
      await Log('backend', 'fatal', 'db', 'Critical database connection failure - connection timeout after 30s');
      throw new Error('Database connection failed');
      
    } catch (error) {
      await Log('backend', 'error', 'controller', 'Database operation failed due to connection issues');
      throw error;
    }
  }

  async simulateAPIEndpoint(endpoint: string) {
    await Log('backend', 'info', 'route', `API request received for endpoint: ${endpoint}`);
    
    try {
      // Simulate authentication
      await Log('backend', 'debug', 'auth', 'Validating request authentication');
      await this.simulateDelay(200);
      
      // Simulate middleware processing
      await Log('backend', 'debug', 'middleware', 'Processing request through middleware chain');
      await this.simulateDelay(100);
      
      // Simulate controller logic
      await Log('backend', 'info', 'controller', `Processing business logic for ${endpoint}`);
      await this.simulateDelay(500);
      
      if (Math.random() > 0.8) {
        // Simulate occasional warnings
        await Log('backend', 'warn', 'controller', 'Response time exceeded threshold - consider optimization');
      }
      
      await Log('backend', 'info', 'route', `API request completed successfully for ${endpoint}`);
      
      return { success: true, data: { message: 'Operation completed' } };
    } catch (error) {
      await Log('backend', 'error', 'route', `API request failed for ${endpoint}: ${error}`);
      throw error;
    }
  }

  private simulateDelay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const demoBackend = new DemoBackendService();