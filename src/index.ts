// Main entry point for the AI Tracking library

export { AITracker } from './AITracker';
export { FailureTracker } from './failure-tracking';

// Export all types
export * from './types';

// Export utility functions
export {
  generateEventId,
  generateConversationId,
  generateUserId,
  generateSessionId,
  getEnhancedUserTraits,
  getEnhancedEventProperties,
  getEventTags,
  sanitizeData,
  validateConfig,
  delay
} from './utils';

// Re-export for convenience
export { AITracker as default } from './AITracker';

// Version information
export const VERSION = '1.0.0';
export const SDK_NAME = 'AI-Tracking-SDK';
