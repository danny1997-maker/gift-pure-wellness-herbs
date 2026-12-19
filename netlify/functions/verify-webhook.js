import { getDatabase } from '@netlify/database';
import { createHmac, timingSafeEqual } from 'node:crypto';
const dataBase = getDatabase();
export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', {
      status: 405,
    });
  }
  const rawBody = Buffer.from(await req.arrayBuffer());
  const signature = req.headers.get('x-paystack-signature');
  if (!signature) {
    return new Response('Unauthorized', {
      status: 401,
    });
  }
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    console.error('PAYSTACK_SECRET_KEY is missing.');
    return new Response('Server configuration error', {
      status: 500,
    });
  }
  const expectedSignature = createHmac('sha512', secretKey).update(rawBody).digest('hex');
  if (!/^[a-f0-9]{128}$/i.test(signature)) {
    return new Response('Invalid signature', {
      status: 401,
    });
  }
  const receivedBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  const isValid = timingSafeEqual(expectedBuffer, receivedBuffer);
  if (!isValid) {
    return new Response('Unauthorized', {
      status: 401,
    });
  }
  let webhookData;
  try {
    webhookData = JSON.parse(rawBody.toString('utf8'));
  } catch (error) {
    console.error('Invalid webhook JSON:', error);
    return new Response('Invalid JSON', {
      status: 400,
    });
  }
  if (!webhookData || typeof webhookData !== 'object' || Array.isArray(webhookData)) {
    return new Response('Invalid webhook payload', {
      status: 400,
    });
  }
  if (webhookData.event !== 'charge.success') {
    return new Response('Event ignored', {
      status: 200,
    });
  }
  if (
    !webhookData.data ||
    typeof webhookData.data !== 'object' ||
    Array.isArray(webhookData.data)
  ) {
    return new Response('Invalid webhook data', {
      status: 400,
    });
  }
  const reference = webhookData.data?.reference;
  if (typeof reference !== 'string' || !reference.trim()) {
    return new Response('Invalid transaction reference', {
      status: 400,
    });
  }
  const transactionReference = reference.trim();
  let paystackResponse;
  try {
    paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${transactionReference}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      }
    );
  } catch (error) {
    console.error('Paystack network error', error);
    return new Response('Paystack verification unavailable', {
      status: 503,
    });
  }
  if (!paystackResponse.ok) {
    if (paystackResponse.status >= 500) {
      console.error('Paystack server error:', paystackResponse.status);
      return new Response('Paystack temporarily unavailable', {
        status: 503,
      });
    }
    if (paystackResponse.status === 429) {
      console.error('Paystack rate limit error:', paystackResponse.status);
      return new Response('Too many requests. Please try again later.', {
        status: 503,
      });
    }
    if (paystackResponse.status === 401) {
      console.error('Paystack unauthorized error:', paystackResponse.status);
      return new Response('Unauthorized paystack request', {
        status: 503,
      });
    }
    if (paystackResponse.status === 403) {
      console.error('Paystack forbidden error:', paystackResponse.status);
      return new Response('Forbidden paystack request', {
        status: 503,
      });
    }
    if (paystackResponse.status >= 400) {
      console.error('Paystack client error:', paystackResponse.status);
      return new Response('Invalid paystack request', {
        status: 502,
      });
    }
    console.error('Paystack HTTP error:', paystackResponse.status);
    return new Response('Unable to verify transaction', {
      status: 502,
    });
  }
  let paystackData;
  try {
    paystackData = await paystackResponse.json();
  } catch (error) {
    console.error('PAYSTACK RESPONSE PARSING ERROR:', error);
    return new Response('Invalid paystack Response', {
      status: 502,
    });
  }
  if (!paystackData || typeof paystackData !== 'object' || Array.isArray(paystackData)) {
    return new Response('Invalid paystack response', {
      status: 502,
    });
  }
  if (
    paystackData.status !== true ||
    !paystackData.data ||
    typeof paystackData.data !== 'object' ||
    Array.isArray(paystackData.data)
  ) {
    return new Response('Invalid paystack response', {
      status: 502,
    });
  }
  const verifiedReference = paystackData.data.reference;
  if (typeof verifiedReference !== 'string' || !verifiedReference.trim()) {
    return new Response('Invalid transaction reference', {
      status: 400,
    });
  }
  const normalizedReference = verifiedReference.trim();
  if (transactionReference !== normalizedReference) {
    return new Response('Invalid transaction reference', {
      status: 400,
    });
  }
  const status = paystackData.data.status;
  if (status === 'pending') {
    return new Response('Transaction is still pending', {
      status: 503,
    });
  }
  if (status !== 'success' && status !== 'failed') {
    return new Response('Transaction was not successful', {
      status: 503,
    });
  }
  const metadata = paystackData.data.metadata;
  if (
    !metadata ||
    typeof metadata !== 'object' ||
    Array.isArray(metadata) ||
    typeof metadata.orderId !== 'string' ||
    !metadata.orderId.trim()
  ) {
    return new Response('Invalid order metadata', {
      status: 400,
    });
  }
  const orderId = paystackData.data.metadata.orderId.trim();
  let orderResult;
  try {
    orderResult = await dataBase.sql`
     SELECT id, total_amount, reference, payment_status
     FROM orders
     WHERE id = ${orderId}`;
  } catch (error) {
    console.error('DATABASE SELECT ERROR:', error);
    return new Response('Database temporarily unavailable.', {
      status: 503,
    });
  }
  if (orderResult.length === 0) {
    return new Response('Order temporarily unavailable.', {
      status: 503,
    });
  }
  const orderAmount = Number(orderResult[0].total_amount);
  const paystackAmount = paystackData.data.amount;
  if (
    !Number.isSafeInteger(orderAmount) ||
    !Number.isSafeInteger(paystackAmount) ||
    orderAmount !== paystackAmount
  ) {
    return new Response('Mismatched payment amount', {
      status: 400,
    });
  }
  if (paystackData.data.currency !== 'NGN') {
    return new Response('Invalid currency', {
      status: 400,
    });
  }

  if (status === 'failed') {
    if (orderResult[0].payment_status === 'success') {
      return new Response('Payment already confirmed', {
        status: 200,
      });
    }
    try {
      const failedAttempt = await dataBase.sql`
      UPDATE payment_attempts
       SET
        status = 'failed',
        updated_at = NOW()
       WHERE order_id = ${orderId}
       AND reference = ${normalizedReference}
       AND NOT EXISTS(
         SELECT 1
         FROM orders
         WHERE orders.id = payment_attempts.order_id
         AND orders.payment_status = 'success')
       RETURNING id`;
      if (failedAttempt.length !== 1) {
        let currentOrder;
        try {
          currentOrder = await dataBase.sql`
            SELECT id, payment_status
            FROM orders
            WHERE orders.id = ${orderId}`;
          if (currentOrder.length === 0) {
            return new Response('Order not found', {
              status: 404,
            });
          }
          if (currentOrder[0].payment_status !== 'success') {
            return new Response('Payment attempt unknown', {
              status: 409,
            });
          }
          if (currentOrder[0].payment_status === 'success') {
            return new Response('Payment already made', {
              status: 200,
            });
          }
        } catch (error) {
          console.error('DATABASE SELECT ERROR:', error);
          return new Response('Payment processing is temporarily unavailable', {
            status: 503,
          });
        }
      }
    } catch (error) {
      console.error('FAILED PAYMENT ATTEMPT UPDATE ERROR:', error);
      return new Response('Payment status could not be updated.', {
        status: 503,
      });
    }
    return new Response('Transaction failed.', {
      status: 200,
    });
  }

  if (orderResult[0].reference && orderResult[0].reference !== normalizedReference) {
    return new Response('Transaction reference conflict', {
      status: 409,
    });
  }

  let client;
  let transactionStarted = false;
  let updateResult;
  let currentOrderResult;
  let paymentAttemptUpdate;

  try {
    client = await dataBase.pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    updateResult = await client.query(
      `UPDATE orders
        SET
         reference = $1,
         payment_status = 'success'
        WHERE id = $2
        AND (
         reference IS NULL
         OR reference = $3
        )
        RETURNING id, reference, payment_status;
        `,
      [normalizedReference, orderId, normalizedReference]
    );
    if (updateResult.rows.length === 0) {
      currentOrderResult = await client.query(
        `SELECT id, reference, payment_status
            FROM orders
             WHERE id = $1`,
        [orderId]
      );

      if (currentOrderResult.rows.length === 0) {
        throw new Error('ORDER NOT FOUND AFTER UPDATE FAILED');
      }

      if (
        currentOrderResult.rows[0].payment_status !== 'success' ||
        currentOrderResult.rows[0].reference !== normalizedReference
      ) {
        throw new Error('ORDER FOUND BUT PAYMENT COULD NOT BE PROCESSED');
      }
    }

    paymentAttemptUpdate = await client.query(
      `UPDATE payment_attempts
            SET
             status = 'success',
             updated_at = NOW()
             WHERE order_id = $1
             AND reference = $2
            RETURNING id`,
      [orderId, normalizedReference]
    );

    if (paymentAttemptUpdate.rows.length !== 1) {
      throw new Error('PAYMENT ATTEMPT UPDATE DID NOT MATCH ONE RECORD');
    }

    const paymentAttemptId = paymentAttemptUpdate.rows[0].id;
    await client.query(
      `INSERT INTO notification_attempts(
        payment_attempt_id,
        attempt_number
      )
      VALUES($1, 1)
      ON CONFLICT(payment_attempt_id, attempt_number)
      DO NOTHING`,
      [paymentAttemptId]
    );

    await client.query('COMMIT');
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
        transactionStarted = false;
      } catch (rollbackError) {
        console.error('ROLLBACK ERROR:', rollbackError);
      }
    }
    console.error('PAYMENT TRANSACTION ERROR:', error);
    return new Response('Payment processing is temporarily unavailable', {
      status: 503,
    });
  } finally {
    if (client) {
      client.release();
    }
  }

  return new Response('Payment successful', {
    status: 200,
  });
};
