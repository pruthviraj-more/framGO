export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
export type LogMetadata = Record<string, string | number | boolean | null | undefined>;

interface StructuredLogEntry {
  timestamp: string;
  level: LogLevel;
  service: string;
  correlationId: string;
  component: string;
  message: string;
  stack?: string;
  meta?: LogMetadata;
}

const SERVICE_NAME = 'payment-service';

function writeLog(level: LogLevel, message: string, meta?: LogMetadata, error?: Error): void {
  const correlationId = typeof meta?.correlationId === 'string' ? meta.correlationId : 'system';
  const component = typeof meta?.component === 'string' ? meta.component : 'app';

  const entry: StructuredLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    service: SERVICE_NAME,
    correlationId,
    component,
    message,
    ...(error?.stack ? { stack: error.stack } : {}),
    ...(meta ? { meta } : {}),
  };

  const serialized = JSON.stringify(entry);
  if (level === 'ERROR' || level === 'FATAL') {
    process.stderr.write(`${serialized}\n`);
  } else {
    process.stdout.write(`${serialized}\n`);
  }
}

export const logger = {
  debug: (message: string, meta?: LogMetadata): void => writeLog('DEBUG', message, meta),
  info: (message: string, meta?: LogMetadata): void => writeLog('INFO', message, meta),
  warn: (message: string, meta?: LogMetadata): void => writeLog('WARN', message, meta),
  error: (message: string, meta?: LogMetadata, error?: Error): void =>
    writeLog('ERROR', message, meta, error),
  fatal: (message: string, meta?: LogMetadata, error?: Error): void =>
    writeLog('FATAL', message, meta, error),
};
