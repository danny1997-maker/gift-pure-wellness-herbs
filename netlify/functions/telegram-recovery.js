// Netlify scheduled recovery entry point. It uses the same processor as the HTTP worker.
import { processNotifications } from './telegram-notification-processor.js';

export default async () => {
  return processNotifications();
};

export const config = {
  schedule: '*/15 * * * *',
};
