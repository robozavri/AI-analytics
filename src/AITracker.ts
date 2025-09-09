// Main AI tracking class - equivalent to Raindrop SDK

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  TrackingConfig, 
  UserTraits, 
  EventProperties, 
  TrackingEvent, 
  Attachment, 
  TrackingResponse,
  BatchTrackingResponse,
  EventType,
  EVENT_TYPES
} from './types';
import { 
  generateEventId, 
  generateUserId, 
  getEnhancedUserTraits, 
  getEnhancedEventProperties,
  getEventTags,
  sanitizeData,
  validateConfig,
  delay
} from './utils';

export class AITracker {
  private config: TrackingConfig;
  private httpClient: AxiosInstance;
  private eventQueue: TrackingEvent[] = [];
  private flushTimer?: NodeJS.Timeout;
  private isFlushing = false;

  constructor(config: TrackingConfig) {
    if (!validateConfig(config)) {
      throw new Error('Invalid configuration provided. API key is required.');
    }

    this.config = {
      baseUrl: 'https://api.raindrop.ai/v1',
      debugLogs: false,
      redactPii: true,
      batchSize: 10,
      flushInterval: 5000, // 5 seconds
      retryAttempts: 3,
      timeout: 10000, // 10 seconds
      ...config
    };

    this.httpClient = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'AI-Tracking-SDK/1.0.0'
      }
    });

    // Set up automatic flushing
    this.startAutoFlush();
  }

  /**
   * Track AI interactions (equivalent to raindrop.trackAi)
   */
  async trackAi(params: {
    eventId?: string;
    event: string;
    userId: string;
    model?: string;
    input?: string;
    output?: string;
    properties?: Partial<EventProperties>;
    attachments?: Attachment[];
  }): Promise<TrackingResponse> {
    try {
      const eventId = params.eventId || generateEventId();
      const eventProperties = getEnhancedEventProperties(params.event, params.properties);
      
      const event: TrackingEvent = {
        eventId,
        event: params.event,
        userId: params.userId,
        model: params.model || 'gpt-4o-mini',
        input: params.input,
        output: params.output,
        properties: eventProperties,
        attachments: params.attachments || [],
        timestamp: new Date().toISOString()
      };

      // Add to queue for batch processing
      this.eventQueue.push(event);

      if (this.config.debugLogs) {
        console.log(`[AI-Tracking] Queued event: ${event.event} for user: ${event.userId}`);
      }

      // Auto-flush if queue is full
      if (this.eventQueue.length >= this.config.batchSize!) {
        await this.flush();
      }

      return {
        success: true,
        eventId,
        message: 'Event queued successfully'
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (this.config.debugLogs) {
        console.error('[AI-Tracking] Error tracking AI event:', errorMessage);
      }
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Track general events (equivalent to raindrop.track)
   */
  async track(params: {
    eventId?: string;
    event: string;
    userId: string;
    properties?: Partial<EventProperties>;
    timestamp?: string;
  }): Promise<TrackingResponse> {
    return this.trackAi({
      eventId: params.eventId,
      event: params.event,
      userId: params.userId,
      properties: params.properties
    });
  }

  /**
   * Identify user with traits (equivalent to raindrop.identify)
   */
  async identify(userId: string, traits: Partial<UserTraits> = {}): Promise<TrackingResponse> {
    try {
      const enhancedTraits = getEnhancedUserTraits(traits);
      const sanitizedTraits = this.config.redactPii ? sanitizeData(enhancedTraits, true) : enhancedTraits;

      const event: TrackingEvent = {
        eventId: generateEventId(),
        event: 'user_identified',
        userId,
        properties: {
          eventType: 'user_identified',
          timestamp: new Date().toISOString(),
          sessionId: generateEventId(),
          requestId: generateEventId(),
          ...sanitizedTraits
        }
      };

      this.eventQueue.push(event);

      if (this.config.debugLogs) {
        console.log(`[AI-Tracking] User identified: ${userId}`);
      }

      return {
        success: true,
        eventId: event.eventId,
        message: 'User identified successfully'
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (this.config.debugLogs) {
        console.error('[AI-Tracking] Error identifying user:', errorMessage);
      }
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Track chat message with comprehensive data
   */
  async trackChatMessage(params: {
    userId: string;
    input: string;
    output: string;
    model?: string;
    conversationId?: string;
    properties?: Partial<EventProperties>;
  }): Promise<TrackingResponse> {
    const attachments: Attachment[] = [
      {
        role: 'input',
        content: params.input,
        type: 'text'
      },
      {
        role: 'output',
        content: params.output,
        type: 'text'
      }
    ];

    return this.trackAi({
      event: EVENT_TYPES.CHAT_MESSAGE,
      userId: params.userId,
      model: params.model || 'gpt-4o-mini',
      input: params.input,
      output: params.output,
      properties: {
        ...params.properties,
        conversationId: params.conversationId,
        tool_call: 'chat_completion',
        system_prompt: 'AI assistant response',
        experiment: 'ai_tracking_test',
        response_length: params.output.length,
        response_tokens: Math.floor(params.output.length / 4), // Rough estimation
        model_used: params.model || 'gpt-4o-mini',
        processing_time: new Date().toISOString()
      },
      attachments
    });
  }

  /**
   * Track user feedback (thumbs up/down)
   */
  async trackFeedback(params: {
    userId: string;
    eventId: string;
    type: 'thumbs_up' | 'thumbs_down';
    comment?: string;
    sentiment?: 'POSITIVE' | 'NEGATIVE';
  }): Promise<TrackingResponse> {
    return this.trackAi({
      eventId: params.eventId,
      event: params.type,
      userId: params.userId,
      input: 'User feedback',
      output: params.comment || `${params.type} feedback`,
      properties: {
        eventType: 'user_feedback',
        feedback_type: params.type,
        sentiment: params.sentiment || (params.type === 'thumbs_up' ? 'POSITIVE' : 'NEGATIVE'),
        comment: params.comment,
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track tool usage
   */
  async trackToolUsage(params: {
    userId: string;
    toolName: string;
    input: string;
    output: string;
    success: boolean;
    duration?: number;
    properties?: Partial<EventProperties>;
  }): Promise<TrackingResponse> {
    return this.trackAi({
      event: EVENT_TYPES.TOOL_USAGE,
      userId: params.userId,
      input: params.input,
      output: params.output,
      properties: {
        ...params.properties,
        tool_name: params.toolName,
        tool_success: params.success,
        tool_duration: params.duration || 0,
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track user behavior events
   */
  async trackBehavior(params: {
    userId: string;
    behaviorType: string;
    properties?: Partial<EventProperties>;
  }): Promise<TrackingResponse> {
    return this.trackAi({
      event: EVENT_TYPES.USER_BEHAVIOR,
      userId: params.userId,
      input: `User behavior: ${params.behaviorType}`,
      output: `Behavior tracked: ${params.behaviorType}`,
      properties: {
        ...params.properties,
        behavior_type: params.behaviorType,
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Flush all queued events
   */
  async flush(): Promise<BatchTrackingResponse> {
    if (this.isFlushing || this.eventQueue.length === 0) {
      return {
        success: true,
        processed: 0,
        failed: 0
      };
    }

    this.isFlushing = true;
    const eventsToFlush = [...this.eventQueue];
    this.eventQueue = [];

    let processed = 0;
    let failed = 0;
    const errors: string[] = [];

    try {
      // Send events in batches
      const batchSize = this.config.batchSize!;
      for (let i = 0; i < eventsToFlush.length; i += batchSize) {
        const batch = eventsToFlush.slice(i, i + batchSize);
        
        try {
          const response = await this.httpClient.post('/events/batch', {
            events: batch
          });

          if (response.status === 200) {
            processed += batch.length;
            if (this.config.debugLogs) {
              console.log(`[AI-Tracking] Flushed ${batch.length} events successfully`);
            }
          } else {
            failed += batch.length;
            errors.push(`Batch failed with status: ${response.status}`);
          }
        } catch (error) {
          failed += batch.length;
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          errors.push(errorMessage);
          
          // Retry logic
          for (let attempt = 1; attempt <= this.config.retryAttempts!; attempt++) {
            try {
              await delay(1000 * attempt); // Exponential backoff
              const retryResponse = await this.httpClient.post('/events/batch', {
                events: batch
              });
              
              if (retryResponse.status === 200) {
                processed += batch.length;
                failed -= batch.length;
                break;
              }
            } catch (retryError) {
              if (attempt === this.config.retryAttempts!) {
                if (this.config.debugLogs) {
                  console.error(`[AI-Tracking] Failed to send batch after ${attempt} retries`);
                }
              }
            }
          }
        }
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(errorMessage);
      if (this.config.debugLogs) {
        console.error('[AI-Tracking] Error flushing events:', errorMessage);
      }
    } finally {
      this.isFlushing = false;
    }

    return {
      success: failed === 0,
      processed,
      failed,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  /**
   * Start automatic flushing
   */
  private startAutoFlush(): void {
    this.flushTimer = setInterval(async () => {
      if (this.eventQueue.length > 0) {
        await this.flush();
      }
    }, this.config.flushInterval);
  }

  /**
   * Stop automatic flushing
   */
  stopAutoFlush(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = undefined;
    }
  }

  /**
   * Get current queue size
   */
  getQueueSize(): number {
    return this.eventQueue.length;
  }

  /**
   * Clear the event queue
   */
  clearQueue(): void {
    this.eventQueue = [];
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<TrackingConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update HTTP client if API key changed
    if (newConfig.apiKey) {
      this.httpClient.defaults.headers['Authorization'] = `Bearer ${newConfig.apiKey}`;
    }
    
    if (newConfig.baseUrl) {
      this.httpClient.defaults.baseURL = newConfig.baseUrl;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): TrackingConfig {
    return { ...this.config };
  }

  /**
   * Cleanup resources
   */
  async destroy(): Promise<void> {
    this.stopAutoFlush();
    await this.flush(); // Flush any remaining events
  }
}
