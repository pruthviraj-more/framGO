type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

interface StructuredLog {
  timestamp: string;
  level: LogLevel;
  correlationId: string;
  component: string;
  message: string;
  context?: Record<string, unknown>;
  stackTrace?: string;
}

const generateCorrelationId = (): string => {
  return 'corr-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36);
};

export const logger = {
  createCorrelationId: generateCorrelationId,

  log(
    level: LogLevel,
    component: string,
    message: string,
    context?: Record<string, unknown>,
    correlationId?: string
  ): void {
    const entry: StructuredLog = {
      timestamp: new Date().toISOString(),
      level,
      correlationId: correlationId || generateCorrelationId(),
      component,
      message,
      context,
    };

    const serialized = JSON.stringify(entry);

    if (level === 'ERROR' || level === 'FATAL') {
      console.error(serialized);
    } else if (level === 'WARN') {
      console.warn(serialized);
    } else {
      console.info(serialized);
    }
  },

  info(component: string, message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log('INFO', component, message, context, correlationId);
  },

  warn(component: string, message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log('WARN', component, message, context, correlationId);
  },

  error(
    component: string,
    message: string,
    error?: Error | unknown,
    context?: Record<string, unknown>,
    correlationId?: string
  ): void {
    const stackTrace = error instanceof Error ? error.stack : undefined;
    const errorDetails = error instanceof Error ? { errorName: error.name, errorMessage: error.message } : { rawError: String(error) };
    
    const entry: StructuredLog = {
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      correlationId: correlationId || generateCorrelationId(),
      component,
      message,
      context: { ...context, ...errorDetails },
      stackTrace,
    };

    console.error(JSON.stringify(entry));
  },
};

