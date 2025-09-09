// TypeScript example usage of the AI Tracking library

import { AITracker, FailureTracker, EVENT_TYPES, UserTraits, EventProperties } from './src/index';

async function runTypeScriptExample(): Promise<void> {
  console.log('🚀 AI Tracking Library TypeScript Example\n');

  // Initialize the tracker with full type safety
  const tracker = new AITracker({
    apiKey: 'your-api-key-here',
    debugLogs: true,
    redactPii: false,
    batchSize: 5,
    flushInterval: 3000
  });

  // Initialize failure tracker
  const failureTracker = new FailureTracker(tracker);

  try {
    // 1. Identify a user with typed traits
    console.log('1. Identifying user...');
    const userTraits: Partial<UserTraits> = {
      name: 'Jane Smith',
      email: 'jane@example.com',
      plan: 'premium',
      company: 'Tech Corp',
      role: 'developer'
    };
    
    await tracker.identify('user-456', userTraits);

    // 2. Track a chat message with typed properties
    console.log('2. Tracking chat message...');
    const chatProperties: Partial<EventProperties> = {
      conversationId: 'conv-456',
      responseLength: 150,
      confidence: 0.95,
      helpfulness: 0.9
    };

    await tracker.trackChatMessage({
      userId: 'user-456',
      input: 'How do I implement authentication?',
      output: 'Here are several ways to implement authentication in your application...',
      model: 'gpt-4o',
      conversationId: 'conv-456',
      properties: chatProperties
    });

    // 3. Track user feedback with proper typing
    console.log('3. Tracking user feedback...');
    await tracker.trackFeedback({
      userId: 'user-456',
      eventId: 'event-456',
      type: 'thumbs_up',
      comment: 'Excellent explanation!',
      sentiment: 'POSITIVE'
    });

    // 4. Track tool usage with success/failure
    console.log('4. Tracking tool usage...');
    await tracker.trackToolUsage({
      userId: 'user-456',
      toolName: 'code_generator',
      input: 'Generate a React component for user login',
      output: 'Here is a complete React login component...',
      success: true,
      duration: 2500,
      properties: {
        tool_version: '1.2.0',
        language: 'typescript',
        framework: 'react'
      }
    });

    // 5. Track user behavior with custom properties
    console.log('5. Tracking user behavior...');
    await tracker.trackBehavior({
      userId: 'user-456',
      behaviorType: 'feature_usage',
      properties: {
        featureName: 'code_generator',
        usageCount: 5,
        sessionDuration: 1800000, // 30 minutes
        pageViews: 12
      }
    });

    // 6. Track failures with typed severity levels
    console.log('6. Tracking failure...');
    await failureTracker.trackFailure({
      userId: 'user-456',
      errorMessage: 'Model error: Invalid response format',
      category: 'model_error',
      severity: 'critical',
      details: {
        modelVersion: 'gpt-4o-0613',
        responseFormat: 'json',
        expectedFormat: 'text',
        timestamp: new Date().toISOString()
      },
      context: {
        conversationId: 'conv-456',
        toolUsed: 'code_generator',
        retryAttempt: 1
      }
    });

    // 7. Track multiple failures with batch processing
    console.log('7. Tracking multiple failures...');
    const failures = [
      {
        userId: 'user-456',
        errorMessage: 'Database connection timeout',
        category: 'database_error' as const,
        severity: 'high' as const,
        details: { timeout: 5000, retries: 3 }
      },
      {
        userId: 'user-789',
        errorMessage: 'Authentication failed',
        category: 'authentication_error' as const,
        severity: 'high' as const,
        details: { tokenExpired: true, lastLogin: '2024-01-01' }
      }
    ];

    const batchResult = await failureTracker.trackFailures(failures);
    console.log('Batch result:', batchResult);

    // 8. Get typed failure statistics
    console.log('8. Getting failure statistics...');
    const stats = failureTracker.getFailureStats();
    const categories = failureTracker.getFailureCategories();
    const criticalFailures = failureTracker.getCriticalFailures();

    console.log(`Total failure categories: ${categories.length}`);
    console.log(`Critical failures: ${criticalFailures.length}`);

    // 9. Check failure rates with typed parameters
    const apiErrorRate = failureTracker.getFailureRate('api_error', 3600000); // 1 hour
    const isHighRate = failureTracker.isFailureRateHigh('api_error', 10, 3600000);

    console.log(`API error rate: ${apiErrorRate} failures/hour`);
    console.log(`Is high rate: ${isHighRate}`);

    // 10. Flush events with typed response
    console.log('10. Flushing events...');
    const flushResult = await tracker.flush();
    console.log(`Flushed ${flushResult.processed} events, ${flushResult.failed} failed`);

    // 11. Configuration management with types
    console.log('11. Updating configuration...');
    tracker.updateConfig({
      debugLogs: false,
      batchSize: 10
    });

    const currentConfig = tracker.getConfig();
    console.log('Current batch size:', currentConfig.batchSize);

    console.log('\n✅ TypeScript example completed successfully!');

  } catch (error) {
    console.error('❌ TypeScript example failed:', error);
  } finally {
    // Cleanup
    await tracker.destroy();
  }
}

// Run the TypeScript example
runTypeScriptExample().catch(console.error);
