import axios from 'axios';
import { LOGGING_CONFIG } from '@/config/logging-config';
import { LogRequest, LogResponse, LogStack, LogLevel, LogPackage } from '@/types/logging';
import AuthService from './auth-service';

class LoggingMiddleware {
  private static instance: LoggingMiddleware;
  private authService: AuthService;

  private constructor() {
    this.authService = AuthService.getInstance();
  }

  static getInstance(): LoggingMiddleware {
    if (!LoggingMiddleware.instance) {
      LoggingMiddleware.instance = new LoggingMiddleware();
    }
    return LoggingMiddleware.instance;
  }

  /**
   * Main logging function - this is the reusable Log function as specified
   * @param stack - 'backend' or 'frontend'
   * @param level - 'debug', 'info', 'warn', 'error', or 'fatal'
   * @param packageName - specific package identifier based on stack
   * @param message - descriptive log message
   */
  async Log(
    stack: LogStack, 
    level: LogLevel, 
    packageName: LogPackage, 
    message: string
  ): Promise<LogResponse | null> {
    try {
      // Validate inputs
      this.validateLogParameters(stack, level, packageName);

      // Get valid authentication token
      const token = await this.authService.getValidToken();

      // Prepare log request
      const logRequest: LogRequest = {
        stack,
        level,
        package: packageName,
        message
      };

      // Make API call to test server
      const response = await axios.post<LogResponse>(
        `${LOGGING_CONFIG.BASE_URL}${LOGGING_CONFIG.ENDPOINTS.LOGS}`,
        logRequest,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`[${stack.toUpperCase()}][${level.toUpperCase()}][${packageName}] ${message}`);
      console.log(`Log created successfully with ID: ${response.data.logID}`);

      return response.data;
    } catch (error) {
      console.error('Failed to create log:', error);
      
      // In a production environment, you might want to:
      // 1. Store failed logs locally for retry
      // 2. Use a fallback logging mechanism
      // 3. Alert monitoring systems
      
      return null;
    }
  }

  /**
   * Convenience methods for different log levels
   */
  async debug(stack: LogStack, packageName: LogPackage, message: string) {
    return this.Log(stack, 'debug', packageName, message);
  }

  async info(stack: LogStack, packageName: LogPackage, message: string) {
    return this.Log(stack, 'info', packageName, message);
  }

  async warn(stack: LogStack, packageName: LogPackage, message: string) {
    return this.Log(stack, 'warn', packageName, message);
  }

  async error(stack: LogStack, packageName: LogPackage, message: string) {
    return this.Log(stack, 'error', packageName, message);
  }

  async fatal(stack: LogStack, packageName: LogPackage, message: string) {
    return this.Log(stack, 'fatal', packageName, message);
  }

  private validateLogParameters(stack: LogStack, level: LogLevel, packageName: LogPackage) {
    const validStacks: LogStack[] = ['backend', 'frontend'];
    const validLevels: LogLevel[] = ['debug', 'info', 'warn', 'error', 'fatal'];
    const validBackendPackages = ['cache', 'controller', 'cron job', 'db', 'domain', 'handler', 'repository', 'route', 'service'];
    const validFrontendPackages = ['api', 'component', 'hook', 'page', 'state', 'style'];
    const validSharedPackages = ['auth', 'config', 'middleware', 'utils'];
    const allValidPackages = [...validBackendPackages, ...validFrontendPackages, ...validSharedPackages];

    if (!validStacks.includes(stack)) {
      throw new Error(`Invalid stack: ${stack}. Must be one of: ${validStacks.join(', ')}`);
    }

    if (!validLevels.includes(level)) {
      throw new Error(`Invalid level: ${level}. Must be one of: ${validLevels.join(', ')}`);
    }

    if (!allValidPackages.includes(packageName)) {
      throw new Error(`Invalid package: ${packageName}. Must be one of: ${allValidPackages.join(', ')}`);
    }

    // Additional validation for stack-specific packages
    if (stack === 'backend' && validFrontendPackages.includes(packageName as string)) {
      throw new Error(`Package '${packageName}' cannot be used with backend stack`);
    }

    if (stack === 'frontend' && validBackendPackages.includes(packageName as string)) {
      throw new Error(`Package '${packageName}' cannot be used with frontend stack`);
    }
  }
}

// Export singleton instance and convenience function
const logger = LoggingMiddleware.getInstance();

// Main Log function for easy import and usage
export const Log = (stack: LogStack, level: LogLevel, packageName: LogPackage, message: string) => {
  return logger.Log(stack, level, packageName, message);
};

// Export convenience methods
export const logDebug = (stack: LogStack, packageName: LogPackage, message: string) => logger.debug(stack, packageName, message);
export const logInfo = (stack: LogStack, packageName: LogPackage, message: string) => logger.info(stack, packageName, message);
export const logWarn = (stack: LogStack, packageName: LogPackage, message: string) => logger.warn(stack, packageName, message);
export const logError = (stack: LogStack, packageName: LogPackage, message: string) => logger.error(stack, packageName, message);
export const logFatal = (stack: LogStack, packageName: LogPackage, message: string) => logger.fatal(stack, packageName, message);

export default logger;