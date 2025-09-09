// Example usage of the AI Tracking library

const { AITracker, FailureTracker, EVENT_TYPES } = require('./dist/index.js');

async function runExample() {
  console.log('🚀 AI Tracking Library Example\n');

  // Initialize the tracker
  const tracker = new AITracker({
    apiKey: 'your-api-key-here',
    debugLogs: true,
    redactPii: false
  });

  // Initialize failure tracker
  const failureTracker = new FailureTracker(tracker);

  try {
    // 1. Identify a user
    console.log('1. Identifying user...');
    await tracker.identify('user-123', {
      name: 'John Doe',
      email: 'john@example.com',
      plan: 'premium'
    });

    // 2. Track a chat message
    console.log('2. Tracking chat message...');
    await tracker.trackChatMessage({
      userId: 'user-123',
      input: 'What is the weather like today?',
      output: 'I cannot check the current weather, but I can help you find weather information.',
      model: 'gpt-4o-mini',
      conversationId: 'conv-123'
    });

    // 3. Track user feedback
    console.log('3. Tracking user feedback...');
    await tracker.trackFeedback({
      userId: 'user-123',
      eventId: 'event-123',
      type: 'thumbs_up',
      comment: 'Very helpful response!',
      sentiment: 'POSITIVE'
    });

    // 4. Track tool usage
    console.log('4. Tracking tool usage...');
    await tracker.trackToolUsage({
      userId: 'user-123',
      toolName: 'web_search',
      input: 'weather in New York',
      output: 'Current weather in New York is 72°F and sunny',
      success: true,
      duration: 1500
    });

    // 5. Track user behavior
    console.log('5. Tracking user behavior...');
    await tracker.trackBehavior({
      userId: 'user-123',
      behaviorType: 'page_scroll',
      properties: {
        scrollDepth: 75,
        timeOnPage: 120000
      }
    });

    // 6. Track a failure
    console.log('6. Tracking failure...');
    await failureTracker.trackFailure({
      userId: 'user-123',
      errorMessage: 'API error: Rate limit exceeded',
      details: {
        statusCode: 429,
        retryAfter: 60
      }
    });

    // 7. Track multiple failures
    console.log('7. Tracking multiple failures...');
    await failureTracker.trackFailures([
      {
        userId: 'user-123',
        errorMessage: 'Database connection failed',
        category: 'database_error',
        severity: 'high'
      },
      {
        userId: 'user-456',
        errorMessage: 'Authentication token expired',
        category: 'authentication_error',
        severity: 'high'
      }
    ]);

    // 8. Get failure statistics
    console.log('8. Getting failure statistics...');
    const stats = failureTracker.getFailureStats();
    console.log('Failure stats:', Object.keys(stats).length, 'categories');

    // 9. Flush all events
    console.log('9. Flushing events...');
    const flushResult = await tracker.flush();
    console.log('Flush result:', flushResult);

    console.log('\n✅ Example completed successfully!');

  } catch (error) {
    console.error('❌ Example failed:', error.message);
  } finally {
    // Cleanup
    await tracker.destroy();
  }
}

// Run the example
runExample().catch(console.error);
