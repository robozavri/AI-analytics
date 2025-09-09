// Jest setup file for AI Tracking library tests

// Mock axios for testing
jest.mock('axios');
const mockedAxios = require('axios');

// Mock axios instance
const mockAxiosInstance = {
  post: jest.fn(),
  defaults: {
    headers: {},
    baseURL: 'https://api.test.com/v1'
  }
};

mockedAxios.create.mockReturnValue(mockAxiosInstance);

// Mock successful API responses
mockAxiosInstance.post.mockResolvedValue({
  status: 200,
  data: { success: true }
});

// Mock console methods to avoid noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
};

// Mock process.memoryUsage for Node.js environment
if (typeof process !== 'undefined') {
  process.memoryUsage = jest.fn(() => ({
    heapUsed: 1024 * 1024 * 10, // 10MB
    heapTotal: 1024 * 1024 * 20, // 20MB
    external: 1024 * 1024 * 5,   // 5MB
    rss: 1024 * 1024 * 30        // 30MB
  })) as any;
}

// Mock navigator for browser environment
Object.defineProperty(global, 'navigator', {
  value: {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    language: 'en-US'
  },
  writable: true
});

// Mock screen for browser environment
Object.defineProperty(global, 'screen', {
  value: {
    width: 1920,
    height: 1080
  },
  writable: true
});

// Export mock for use in tests
export { mockAxiosInstance };
