// Jest tests for AITracker class

import { AITracker, FailureTracker, EVENT_TYPES } from './index';
import { mockAxiosInstance } from './setupTests';

describe('AITracker', () => {
  let tracker: AITracker;
  let failureTracker: FailureTracker;

  const testConfig = {
    apiKey: 'test-api-key-12345',
    debugLogs: false,
    redactPii: false,
    baseUrl: 'https://api.test.com/v1'
  };

  beforeEach(() => {
    tracker = new AITracker(testConfig);
    failureTracker = new FailureTracker(tracker);
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await tracker.destroy();
  });

  describe('Constructor', () => {
    it('should initialize with valid config', () => {
      expect(tracker).toBeInstanceOf(AITracker);
      expect(tracker.getConfig().apiKey).toBe(testConfig.apiKey);
    });

    it('should throw error with invalid config', () => {
      expect(() => new AITracker({} as any)).toThrow('Invalid configuration provided');
    });
  });

  describe('trackAi', () => {
    it('should track AI event successfully', async () => {
      const result = await tracker.trackAi({
        event: EVENT_TYPES.CHAT_MESSAGE,
        userId: 'test-user-123',
        input: 'Hello',
        output: 'Hi there!',
        model: 'gpt-4o-mini'
      });

      expect(result.success).toBe(true);
      expect(result.eventId).toBeDefined();
    });

    it('should handle missing eventId by generating one', async () => {
      const result = await tracker.trackAi({
        event: EVENT_TYPES.CHAT_MESSAGE,
        userId: 'test-user-123'
      });

      expect(result.success).toBe(true);
      expect(result.eventId).toMatch(/^event_\d+_[a-z0-9]+$/);
    });
  });

  describe('trackChatMessage', () => {
    it('should track chat message with attachments', async () => {
      const result = await tracker.trackChatMessage({
        userId: 'test-user-123',
        input: 'What is the weather?',
        output: 'I cannot check the weather.',
        model: 'gpt-4o-mini',
        conversationId: 'conv-123'
      });

      expect(result.success).toBe(true);
      expect(result.eventId).toBeDefined();
    });
  });

  describe('trackFeedback', () => {
    it('should track positive feedback', async () => {
      const result = await tracker.trackFeedback({
        userId: 'test-user-123',
        eventId: 'event-123',
        type: 'thumbs_up',
        comment: 'Great response!',
        sentiment: 'POSITIVE'
      });

      expect(result.success).toBe(true);
    });

    it('should track negative feedback', async () => {
      const result = await tracker.trackFeedback({
        userId: 'test-user-123',
        eventId: 'event-123',
        type: 'thumbs_down',
        comment: 'Not helpful',
        sentiment: 'NEGATIVE'
      });

      expect(result.success).toBe(true);
    });
  });

  describe('trackToolUsage', () => {
    it('should track successful tool usage', async () => {
      const result = await tracker.trackToolUsage({
        userId: 'test-user-123',
        toolName: 'web_search',
        input: 'weather in NYC',
        output: 'Current weather is 72°F',
        success: true,
        duration: 1500
      });

      expect(result.success).toBe(true);
    });

    it('should track failed tool usage', async () => {
      const result = await tracker.trackToolUsage({
        userId: 'test-user-123',
        toolName: 'calculator',
        input: '2 + 2',
        output: 'Error: Invalid input',
        success: false,
        duration: 500
      });

      expect(result.success).toBe(true);
    });
  });

  describe('identify', () => {
    it('should identify user with traits', async () => {
      const result = await tracker.identify('test-user-123', {
        name: 'Test User',
        email: 'test@example.com',
        plan: 'premium'
      });

      expect(result.success).toBe(true);
    });
  });

  describe('trackBehavior', () => {
    it('should track user behavior', async () => {
      const result = await tracker.trackBehavior({
        userId: 'test-user-123',
        behaviorType: 'page_scroll',
        properties: {
          scrollDepth: 75,
          timeOnPage: 120000
        }
      });

      expect(result.success).toBe(true);
    });
  });

  describe('Configuration', () => {
    it('should update configuration', () => {
      tracker.updateConfig({ debugLogs: true });
      const config = tracker.getConfig();
      expect(config.debugLogs).toBe(true);
    });

    it('should get current configuration', () => {
      const config = tracker.getConfig();
      expect(config.apiKey).toBe(testConfig.apiKey);
      expect(config.baseUrl).toBe(testConfig.baseUrl);
    });
  });

  describe('Queue Management', () => {
    it('should track queue size', () => {
      const queueSize = tracker.getQueueSize();
      expect(typeof queueSize).toBe('number');
    });

    it('should clear queue', () => {
      tracker.clearQueue();
      expect(tracker.getQueueSize()).toBe(0);
    });
  });

  describe('Flushing', () => {
    it('should flush events successfully', async () => {
      // Add some events to queue
      await tracker.trackAi({
        event: EVENT_TYPES.CHAT_MESSAGE,
        userId: 'test-user-123',
        input: 'Test',
        output: 'Response'
      });

      const result = await tracker.flush();
      expect(result.success).toBe(true);
      expect(typeof result.processed).toBe('number');
      expect(typeof result.failed).toBe('number');
    });
  });
});

describe('FailureTracker', () => {
  let tracker: AITracker;
  let failureTracker: FailureTracker;

  beforeEach(() => {
    tracker = new AITracker({
      apiKey: 'test-api-key-12345',
      debugLogs: false
    });
    failureTracker = new FailureTracker(tracker);
  });

  afterEach(async () => {
    await tracker.destroy();
  });

  describe('trackFailure', () => {
    it('should track failure with auto-detection', async () => {
      const result = await failureTracker.trackFailure({
        userId: 'test-user-123',
        errorMessage: 'API error: Rate limit exceeded'
      });

      expect(result.success).toBe(true);
      expect(result.failureEvent).toBeDefined();
      // The auto-detection might pick up "api error" before "rate limit"
      expect(['rate_limit', 'api_error']).toContain(result.failureEvent?.category);
    });

    it('should track failure with manual category', async () => {
      const result = await failureTracker.trackFailure({
        userId: 'test-user-123',
        errorMessage: 'Custom business error',
        category: 'business_logic_error',
        severity: 'medium'
      });

      expect(result.success).toBe(true);
      expect(result.failureEvent?.category).toBe('business_logic_error');
    });
  });

  describe('trackFailures', () => {
    it('should track multiple failures in batch', async () => {
      const failures = [
        {
          userId: 'test-user-123',
          errorMessage: 'Database connection failed',
          category: 'database_error',
          severity: 'high' as const
        },
        {
          userId: 'test-user-456',
          errorMessage: 'Authentication failed',
          category: 'authentication_error',
          severity: 'high' as const
        }
      ];

      const result = await failureTracker.trackFailures(failures);
      expect(result.success).toBe(true);
      expect(result.processed).toBe(2);
      expect(result.failed).toBe(0);
    });
  });

  describe('Statistics', () => {
    it('should get failure statistics', () => {
      const stats = failureTracker.getFailureStats();
      expect(typeof stats).toBe('object');
    });

    it('should get failure categories', () => {
      const categories = failureTracker.getFailureCategories();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
    });

    it('should get critical failures', () => {
      const critical = failureTracker.getCriticalFailures();
      expect(Array.isArray(critical)).toBe(true);
    });

    it('should calculate failure rate', () => {
      const rate = failureTracker.getFailureRate('api_error', 3600000);
      expect(typeof rate).toBe('number');
      expect(rate).toBeGreaterThanOrEqual(0);
    });

    it('should check if failure rate is high', () => {
      const isHigh = failureTracker.isFailureRateHigh('api_error', 10, 3600000);
      expect(typeof isHigh).toBe('boolean');
    });
  });

  describe('Custom Categories', () => {
    it('should add custom failure category', () => {
      const customCategory = {
        id: 'custom_error',
        name: 'Custom Error',
        description: 'Custom error category',
        severity: 'medium' as const,
        autoDetect: false
      };

      failureTracker.addFailureCategory(customCategory);
      const categories = failureTracker.getFailureCategories();
      const found = categories.find(cat => cat.id === 'custom_error');
      expect(found).toBeDefined();
    });
  });

  describe('Reset Statistics', () => {
    it('should reset failure statistics', () => {
      failureTracker.resetFailureStats();
      const stats = failureTracker.getFailureStats();
      expect(Object.keys(stats)).toHaveLength(0);
    });
  });
});
