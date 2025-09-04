export const LOGGING_CONFIG = {
  BASE_URL: 'http://20.244.56.144/evaluation-service',
  ENDPOINTS: {
    REGISTER: '/register',
    AUTH: '/auth',
    LOGS: '/logs'
  },
  // Demo credentials - In real implementation, these would come from environment variables
  DEMO_CREDENTIALS: {
    email: 'demo@university.edu',
    name: 'Demo User',
    rollNo: 'DEMO123',
    mobileNo: '9999999999',
    githubUsername: 'demo-user',
    accessCode: 'DEMO_CODE' // This would be provided via email in real scenario
  }
} as const;