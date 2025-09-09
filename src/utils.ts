// Utility functions for the AI tracking library

import { UserTraits, EventProperties } from './types';

/**
 * Generate a unique event ID
 */
export function generateEventId(): string {
  return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique conversation ID
 */
export function generateConversationId(): string {
  return `convo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique user ID
 */
export function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get enhanced user traits with comprehensive data
 */
export function getEnhancedUserTraits(overrides: Partial<UserTraits> = {}): UserTraits {
  const now = new Date().toISOString();
  
  return {
    // Basic identification
    name: "AI User",
    email: "user@ai-tracking-demo.com",
    userId: generateUserId(),
    
    // Plan and subscription info
    plan: "premium",
    subscription: "monthly",
    billingCycle: "monthly",
    trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    
    // System and device info
    os: typeof globalThis !== 'undefined' && 'navigator' in globalThis ? getOSInfo() : "Unknown",
    osVersion: "10.0.0",
    browser: typeof globalThis !== 'undefined' && 'navigator' in globalThis ? getBrowserInfo() : "Unknown",
    browserVersion: "120.0.0.0",
    device: typeof globalThis !== 'undefined' && 'navigator' in globalThis ? getDeviceType() : "desktop",
    screenResolution: typeof globalThis !== 'undefined' && 'screen' in globalThis ? `${(globalThis as any).screen.width}x${(globalThis as any).screen.height}` : "1920x1080",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: typeof globalThis !== 'undefined' && 'navigator' in globalThis ? (globalThis as any).navigator.language : "en-US",
    
    // Location info (approximate)
    country: "US",
    region: "California",
    city: "San Francisco",
    
    // Usage patterns
    firstSeen: now,
    lastSeen: now,
    sessionCount: Math.floor(Math.random() * 100) + 1,
    totalMessages: Math.floor(Math.random() * 500) + 1,
    
    // Preferences
    theme: "dark",
    notifications: true,
    autoSave: true,
    
    // AI interaction preferences
    preferredModel: "gpt-4o",
    maxTokens: 1000,
    temperature: 0.7,
    
    // Business context
    company: "AI Tracking Demo Corp",
    role: "developer",
    team: "ai-integration",
    department: "engineering",
    
    // Custom properties
    experimentGroup: "A",
    featureFlags: ["new_ui", "advanced_tracking", "beta_features"],
    customTags: ["power_user", "early_adopter", "ai_enthusiast"],
    
    // Apply any overrides
    ...overrides,
  };
}

/**
 * Get enhanced event properties with comprehensive data
 */
export function getEnhancedEventProperties(
  eventType: string, 
  additionalData: Record<string, any> = {}
): EventProperties {
  const baseProperties: EventProperties = {
    // Event metadata
    eventType: eventType,
    timestamp: new Date().toISOString(),
    sessionId: generateSessionId(),
    requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    
    // Performance metrics
    responseTime: Math.floor(Math.random() * 2000) + 100,
    processingTime: Math.floor(Math.random() * 1500) + 50,
    memoryUsage: typeof process !== 'undefined' && process.memoryUsage ? process.memoryUsage().heapUsed : 0,
    
    // AI model details
    model: "gpt-4o-mini",
    modelVersion: "0613",
    modelProvider: "openai",
    modelFamily: "gpt-4",
    maxTokens: 1000,
    temperature: 0.7,
    topP: 1.0,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0,
    
    // Token usage (estimated)
    promptTokens: Math.floor(Math.random() * 100) + 10,
    completionTokens: Math.floor(Math.random() * 200) + 20,
    totalTokens: Math.floor(Math.random() * 300) + 30,
    
    // Quality metrics
    confidence: Math.random() * 0.3 + 0.7, // 0.7-1.0
    relevance: Math.random() * 0.2 + 0.8, // 0.8-1.0
    helpfulness: Math.random() * 0.2 + 0.8, // 0.8-1.0
    
    // Context information
    conversationLength: Math.floor(Math.random() * 20) + 1,
    messagePosition: Math.floor(Math.random() * 10) + 1,
    isFirstMessage: Math.random() > 0.5,
    isLastMessage: Math.random() > 0.7,
    
    // User behavior
    typingSpeed: Math.floor(Math.random() * 50) + 20, // WPM
    pauseTime: Math.floor(Math.random() * 5000) + 1000, // ms
    editCount: Math.floor(Math.random() * 3),
    
    // System context
    serverLoad: Math.random() * 0.5 + 0.3, // 0.3-0.8
    cacheHit: Math.random() > 0.3,
    rateLimitRemaining: Math.floor(Math.random() * 1000) + 100,
    
    // Experiment and A/B testing
    experimentId: "ai_tracking_max",
    variant: Math.random() > 0.5 ? "control" : "treatment",
    cohort: "power_users",
    
    // Tags for categorization
    tags: ["ai_chat", "demo", "tracking_test", "ai_integration"],
    
    // Custom business metrics
    businessValue: Math.random() * 100,
    userSatisfaction: Math.random() * 0.4 + 0.6, // 0.6-1.0
    conversionProbability: Math.random() * 0.3 + 0.1, // 0.1-0.4
    
    // Error tracking
    hasError: false,
    errorRate: 0.0,
    retryCount: 0,
    
    // Additional data passed in
    ...additionalData,
  };
  
  return baseProperties;
}

/**
 * Get event-specific tags
 */
export function getEventTags(eventType: string): string[] {
  const baseTags = ["ai_demo", "ai_integration", "typescript", "tracking"];
  
  const eventSpecificTags: Record<string, string[]> = {
    chat_message: ["conversation", "user_input", "ai_response", "interaction"],
    chat_error: ["error", "failure", "debugging", "troubleshooting"],
    user_feedback: ["feedback", "rating", "satisfaction", "quality"],
    tool_usage: ["tool", "function_call", "external_api", "integration"],
    user_behavior: ["behavior", "pattern", "analytics", "insights"],
    failure_detected: ["failure", "error", "monitoring", "alert"],
  };
  
  return [...baseTags, ...(eventSpecificTags[eventType] || [])];
}

/**
 * Get OS information from user agent
 */
function getOSInfo(): string {
  if (typeof globalThis === 'undefined' || !('navigator' in globalThis)) return 'Unknown';
  
  const userAgent = (globalThis as any).navigator.userAgent;
  if (userAgent.includes('Windows')) return 'Windows';
  if (userAgent.includes('Mac')) return 'macOS';
  if (userAgent.includes('Linux')) return 'Linux';
  if (userAgent.includes('Android')) return 'Android';
  if (userAgent.includes('iOS')) return 'iOS';
  return 'Unknown';
}

/**
 * Get browser information from user agent
 */
function getBrowserInfo(): string {
  if (typeof globalThis === 'undefined' || !('navigator' in globalThis)) return 'Unknown';
  
  const userAgent = (globalThis as any).navigator.userAgent;
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  return 'Unknown';
}

/**
 * Get device type from user agent
 */
function getDeviceType(): string {
  if (typeof globalThis === 'undefined' || !('navigator' in globalThis)) return 'desktop';
  
  const userAgent = (globalThis as any).navigator.userAgent;
  if (/Mobi|Android/i.test(userAgent)) return 'mobile';
  if (/Tablet|iPad/i.test(userAgent)) return 'tablet';
  return 'desktop';
}

/**
 * Sanitize data for PII redaction
 */
export function sanitizeData(data: any, redactPii: boolean = false): any {
  if (!redactPii) return data;
  
  if (typeof data === 'string') {
    // Simple email redaction
    return data.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[REDACTED_EMAIL]');
  }
  
  if (typeof data === 'object' && data !== null) {
    const sanitized = { ...data };
    if (sanitized.email) sanitized.email = '[REDACTED_EMAIL]';
    if (sanitized.name) sanitized.name = '[REDACTED_NAME]';
    return sanitized;
  }
  
  return data;
}

/**
 * Validate tracking configuration
 */
export function validateConfig(config: any): boolean {
  if (!config || typeof config !== 'object') return false;
  if (!config.apiKey || typeof config.apiKey !== 'string') return false;
  return true;
}

/**
 * Create a delay utility
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
