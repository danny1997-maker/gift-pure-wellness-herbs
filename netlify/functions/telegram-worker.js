// HTTP entry point for immediate, authenticated notification processing.
import { timingSafeEqual } from 'node:crypto';
import { processNotifications } from './telegram-notification-processor.js';

function isAuthorized(request) {
  const expectedSecret = process.env.TELEGRAM_WORKER_SECRET;
  const suppliedSecret = request.headers.get('x-gpwh-worker-secret');

  if (!expectedSecret || !suppliedSecret) return false;

  const expected = Buffer.from(expectedSecret, 'utf8');
  const supplied = Buffer.from(suppliedSecret, 'utf8');

  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  if (!isAuthorized(request)) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    return await processNotifications();
  } catch (error) {
    console.error('IMMEDIATE TELEGRAM WORKER ERROR:', error);
    return new Response('Notification worker failed', { status: 500 });
  }
};
