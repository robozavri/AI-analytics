// Core tracking types and interfaces

export interface TrackingConfig {
  apiKey: string;
  baseUrl?: string;
  debugLogs?: boolean;
  redactPii?: boolean;
  batchSize?: number;
  flushInterval?: number;
  retryAttempts?: number;
  timeout?: number;
}

export interface UserTraits {
  // Basic identification
  userId?: string;
  name?: string;
  email?: string;
  
  // Plan & subscription
  plan?: string;
  subscription?: string;
  billingCycle?: string;
  trialEndsAt?: string;
  
  // System & device info
  os?: string;
  osVersion?: string;
  browser?: string;
  browserVersion?: string;
  device?: string;
  screenResolution?: string;
  timezone?: string;
  language?: string;
  
  // Location information
  country?: string;
  region?: string;
  city?: string;
  
  // Usage patterns
  firstSeen?: string;
  lastSeen?: string;
  sessionCount?: number;
  totalMessages?: number;
  
  // Preferences
  theme?: string;
  notifications?: boolean;
  autoSave?: boolean;
  
  // AI interaction preferences
  preferredModel?: string;
  maxTokens?: number;
  temperature?: number;
  
  // Business context
  company?: string;
  role?: string;
  team?: string;
  department?: string;
  
  // Custom properties
  experimentGroup?: string;
  featureFlags?: string[];
  customTags?: string[];
  
  // Additional custom traits
  [key: string]: any;
}

export interface EventProperties {
  // Event metadata
  eventType: string;
  timestamp: string;
  sessionId: string;
  requestId: string;
  
  // Performance metrics
  responseTime?: number;
  processingTime?: number;
  memoryUsage?: number;
  
  // AI model details
  model?: string;
  modelVersion?: string;
  modelProvider?: string;
  modelFamily?: string;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  
  // Token usage
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  
  // Quality metrics
  confidence?: number;
  relevance?: number;
  helpfulness?: number;
  
  // Context information
  conversationLength?: number;
  messagePosition?: number;
  isFirstMessage?: boolean;
  isLastMessage?: boolean;
  
  // User behavior
  typingSpeed?: number;
  pauseTime?: number;
  editCount?: number;
  
  // System context
  serverLoad?: number;
  cacheHit?: boolean;
  rateLimitRemaining?: number;
  
  // Experiment and A/B testing
  experimentId?: string;
  variant?: string;
  cohort?: string;
  
  // Tags for categorization
  tags?: string[];
  
  // Custom business metrics
  businessValue?: number;
  userSatisfaction?: number;
  conversionProbability?: number;
  
  // Error tracking
  hasError?: boolean;
  errorRate?: number;
  retryCount?: number;
  
  // Additional custom properties
  [key: string]: any;
}

export interface TrackingEvent {
  eventId: string;
  event: string;
  userId: string;
  model?: string;
  input?: string;
  output?: string;
  properties?: EventProperties;
  attachments?: Attachment[];
  timestamp?: string;
}

export interface Attachment {
  role: 'input' | 'output' | 'system' | 'context';
  content: string;
  type?: 'text' | 'json' | 'markdown';
  metadata?: Record<string, any>;
}

export interface FailureCategory {
  id: string;
  name: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  autoDetect: boolean;
  patterns?: string[];
}

export interface FailureEvent {
  eventId: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  details?: Record<string, any>;
  userId: string;
  timestamp: string;
  autoDetected: boolean;
  confidence?: number;
  context?: Record<string, any>;
}

export interface TrackingResponse {
  success: boolean;
  eventId?: string;
  error?: string;
  message?: string;
}

export interface BatchTrackingResponse {
  success: boolean;
  processed: number;
  failed: number;
  errors?: string[];
}

// Event type constants
export const EVENT_TYPES = {
  CHAT_MESSAGE: 'chat_message',
  CHAT_ERROR: 'chat_error',
  USER_FEEDBACK: 'user_feedback',
  FEEDBACK_ANALYTICS: 'feedback_analytics',
  USER_INTENT: 'user_intent',
  USER_BEHAVIOR: 'user_behavior',
  PAGE_LOADED: 'page_loaded',
  PAGE_VISIBILITY_CHANGED: 'page_visibility_changed',
  PAGE_BEFORE_UNLOAD: 'page_before_unload',
  USER_TYPING: 'user_typing',
  INPUT_FOCUSED: 'input_focused',
  USER_SCROLLED: 'user_scrolled',
  FEEDBACK_SUBMITTED: 'feedback_submitted',
  TOOL_USAGE: 'tool_usage',
  FAILURE_DETECTED: 'failure_detected'
} as const;

export type EventType = typeof EVENT_TYPES[keyof typeof EVENT_TYPES];
