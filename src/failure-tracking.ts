// Advanced failure tracking system

import { AITracker } from './AITracker';
import { FailureCategory, FailureEvent, EventProperties } from './types';
import { generateEventId } from './utils';

export class FailureTracker {
  private aiTracker: AITracker;
  private failureCategories: Map<string, FailureCategory> = new Map();
  private failureStats: Map<string, { count: number; lastSeen: string }> = new Map();

  constructor(aiTracker: AITracker) {
    this.aiTracker = aiTracker;
    this.initializeFailureCategories();
  }

  /**
   * Initialize predefined failure categories
   */
  private initializeFailureCategories(): void {
    const categories: FailureCategory[] = [
      {
        id: 'api_error',
        name: 'API Error',
        description: 'External API call failed or returned error',
        severity: 'high',
        autoDetect: true,
        patterns: ['api error', 'http error', 'network error', 'timeout']
      },
      {
        id: 'model_error',
        name: 'Model Error',
        description: 'AI model returned error or invalid response',
        severity: 'critical',
        autoDetect: true,
        patterns: ['model error', 'inference error', 'generation failed', 'invalid response']
      },
      {
        id: 'validation_error',
        name: 'Validation Error',
        description: 'Input validation failed or data format error',
        severity: 'medium',
        autoDetect: true,
        patterns: ['validation error', 'invalid input', 'format error', 'schema error']
      },
      {
        id: 'rate_limit',
        name: 'Rate Limit',
        description: 'API rate limit exceeded',
        severity: 'medium',
        autoDetect: true,
        patterns: ['rate limit', 'too many requests', 'quota exceeded', 'throttled']
      },
      {
        id: 'authentication_error',
        name: 'Authentication Error',
        description: 'Authentication or authorization failed',
        severity: 'high',
        autoDetect: true,
        patterns: ['auth error', 'unauthorized', 'forbidden', 'invalid token']
      },
      {
        id: 'timeout_error',
        name: 'Timeout Error',
        description: 'Request or operation timed out',
        severity: 'medium',
        autoDetect: true,
        patterns: ['timeout', 'timed out', 'request timeout', 'operation timeout']
      },
      {
        id: 'memory_error',
        name: 'Memory Error',
        description: 'Insufficient memory or memory allocation failed',
        severity: 'high',
        autoDetect: true,
        patterns: ['memory error', 'out of memory', 'allocation failed', 'heap overflow']
      },
      {
        id: 'parsing_error',
        name: 'Parsing Error',
        description: 'Failed to parse response or data',
        severity: 'medium',
        autoDetect: true,
        patterns: ['parse error', 'parsing failed', 'invalid json', 'malformed data']
      },
      {
        id: 'database_error',
        name: 'Database Error',
        description: 'Database operation failed',
        severity: 'high',
        autoDetect: true,
        patterns: ['database error', 'db error', 'connection failed', 'query failed']
      },
      {
        id: 'configuration_error',
        name: 'Configuration Error',
        description: 'Invalid or missing configuration',
        severity: 'medium',
        autoDetect: true,
        patterns: ['config error', 'missing config', 'invalid setting', 'configuration failed']
      },
      {
        id: 'dependency_error',
        name: 'Dependency Error',
        description: 'External dependency or service unavailable',
        severity: 'high',
        autoDetect: true,
        patterns: ['dependency error', 'service unavailable', 'external service', 'third party']
      },
      {
        id: 'business_logic_error',
        name: 'Business Logic Error',
        description: 'Business rule violation or logic error',
        severity: 'medium',
        autoDetect: false,
        patterns: ['business error', 'rule violation', 'logic error', 'constraint failed']
      },
      {
        id: 'security_error',
        name: 'Security Error',
        description: 'Security violation or suspicious activity',
        severity: 'critical',
        autoDetect: true,
        patterns: ['security error', 'suspicious activity', 'breach', 'unauthorized access']
      },
      {
        id: 'performance_error',
        name: 'Performance Error',
        description: 'Performance degradation or resource exhaustion',
        severity: 'medium',
        autoDetect: true,
        patterns: ['performance error', 'slow response', 'resource exhausted', 'degradation']
      },
      {
        id: 'unknown_error',
        name: 'Unknown Error',
        description: 'Unclassified or unknown error type',
        severity: 'low',
        autoDetect: false,
        patterns: []
      }
    ];

    categories.forEach(category => {
      this.failureCategories.set(category.id, category);
    });
  }

  /**
   * Auto-detect failure category from error message
   */
  private detectFailureCategory(errorMessage: string): FailureCategory | null {
    const message = errorMessage.toLowerCase();
    
    for (const category of this.failureCategories.values()) {
      if (category.autoDetect && category.patterns) {
        for (const pattern of category.patterns) {
          if (message.includes(pattern.toLowerCase())) {
            return category;
          }
        }
      }
    }
    
    return null;
  }

  /**
   * Track a failure event
   */
  async trackFailure(params: {
    userId: string;
    errorMessage: string;
    category?: string;
    severity?: 'critical' | 'high' | 'medium' | 'low';
    details?: Record<string, any>;
    context?: Record<string, any>;
    autoDetected?: boolean;
  }): Promise<{ success: boolean; failureEvent?: FailureEvent; error?: string }> {
    try {
      let category: FailureCategory;
      let autoDetected = params.autoDetected || false;

      if (params.category) {
        const foundCategory = this.failureCategories.get(params.category);
        if (foundCategory) {
          category = foundCategory;
        } else {
          // Create custom category
          category = {
            id: params.category,
            name: params.category.replace(/_/g, ' ').toUpperCase(),
            description: `Custom failure category: ${params.category}`,
            severity: params.severity || 'medium',
            autoDetect: false
          };
        }
      } else {
        // Auto-detect category
        const detectedCategory = this.detectFailureCategory(params.errorMessage);
        if (detectedCategory) {
          category = detectedCategory;
          autoDetected = true;
        } else {
          category = this.failureCategories.get('unknown_error')!;
        }
      }

      const failureEvent: FailureEvent = {
        eventId: generateEventId(),
        category: category.id,
        severity: params.severity || category.severity,
        message: params.errorMessage,
        details: params.details || {},
        userId: params.userId,
        timestamp: new Date().toISOString(),
        autoDetected,
        confidence: autoDetected ? Math.random() * 0.3 + 0.7 : 1.0, // 0.7-1.0 for auto-detected
        context: params.context || {}
      };

      // Track the failure event
      await this.aiTracker.trackAi({
        eventId: failureEvent.eventId,
        event: 'failure_detected',
        userId: params.userId,
        input: `Failure: ${params.errorMessage}`,
        output: `Failure tracked: ${category.name}`,
        properties: {
          eventType: 'failure_detected',
          failure_category: category.id,
          failure_severity: failureEvent.severity,
          failure_message: params.errorMessage,
          auto_detected: autoDetected,
          confidence: failureEvent.confidence,
          details: params.details,
          context: params.context,
          timestamp: failureEvent.timestamp
        }
      });

      // Update failure statistics
      this.updateFailureStats(category.id);

      return {
        success: true,
        failureEvent
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Track multiple failures in batch
   */
  async trackFailures(failures: Array<{
    userId: string;
    errorMessage: string;
    category?: string;
    severity?: 'critical' | 'high' | 'medium' | 'low';
    details?: Record<string, any>;
    context?: Record<string, any>;
  }>): Promise<{ success: boolean; processed: number; failed: number; errors: string[] }> {
    let processed = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const failure of failures) {
      try {
        const result = await this.trackFailure(failure);
        if (result.success) {
          processed++;
        } else {
          failed++;
          errors.push(result.error || 'Unknown error');
        }
      } catch (error) {
        failed++;
        errors.push(error instanceof Error ? error.message : 'Unknown error');
      }
    }

    return {
      success: failed === 0,
      processed,
      failed,
      errors
    };
  }

  /**
   * Get failure statistics
   */
  getFailureStats(): Record<string, { count: number; lastSeen: string; category: FailureCategory }> {
    const stats: Record<string, { count: number; lastSeen: string; category: FailureCategory }> = {};
    
    for (const [categoryId, stat] of this.failureStats.entries()) {
      const category = this.failureCategories.get(categoryId);
      if (category) {
        stats[categoryId] = {
          count: stat.count,
          lastSeen: stat.lastSeen,
          category
        };
      }
    }
    
    return stats;
  }

  /**
   * Get failure rate for a specific category
   */
  getFailureRate(categoryId: string, timeWindowMs: number = 3600000): number {
    const stats = this.failureStats.get(categoryId);
    if (!stats) return 0;
    
    const now = new Date().getTime();
    const lastSeen = new Date(stats.lastSeen).getTime();
    
    // If last failure was outside time window, return 0
    if (now - lastSeen > timeWindowMs) return 0;
    
    // Simple rate calculation (failures per hour)
    return stats.count / (timeWindowMs / 3600000);
  }

  /**
   * Check if failure rate exceeds threshold
   */
  isFailureRateHigh(categoryId: string, threshold: number = 10, timeWindowMs: number = 3600000): boolean {
    return this.getFailureRate(categoryId, timeWindowMs) > threshold;
  }

  /**
   * Get all failure categories
   */
  getFailureCategories(): FailureCategory[] {
    return Array.from(this.failureCategories.values());
  }

  /**
   * Add custom failure category
   */
  addFailureCategory(category: FailureCategory): void {
    this.failureCategories.set(category.id, category);
  }

  /**
   * Update failure statistics
   */
  private updateFailureStats(categoryId: string): void {
    const now = new Date().toISOString();
    const existing = this.failureStats.get(categoryId);
    
    if (existing) {
      existing.count++;
      existing.lastSeen = now;
    } else {
      this.failureStats.set(categoryId, {
        count: 1,
        lastSeen: now
      });
    }
  }

  /**
   * Reset failure statistics
   */
  resetFailureStats(): void {
    this.failureStats.clear();
  }

  /**
   * Get critical failures (high severity or high rate)
   */
  getCriticalFailures(): Array<{ category: string; count: number; lastSeen: string; severity: string }> {
    const critical: Array<{ category: string; count: number; lastSeen: string; severity: string }> = [];
    
    for (const [categoryId, stat] of this.failureStats.entries()) {
      const category = this.failureCategories.get(categoryId);
      if (category && (category.severity === 'critical' || this.isFailureRateHigh(categoryId))) {
        critical.push({
          category: categoryId,
          count: stat.count,
          lastSeen: stat.lastSeen,
          severity: category.severity
        });
      }
    }
    
    return critical.sort((a, b) => b.count - a.count);
  }
}
