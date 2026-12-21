import { getDatabase } from '@netlify/database';
const dataBase = getDatabase();

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({
        message: 'Method Not Allowed',
      }),
      {
        status: 405,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  let paymentData;
  try {
    paymentData = await req.json();
  } catch {
    return new Response(
      JSON.stringify({
        message: 'Invalid JSON request body',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (
    !paymentData.reference ||
    typeof paymentData.reference !== 'string' ||
    !paymentData.reference.trim()
  ) {
    return new Response(
      JSON.stringify({
        message: 'Payment reference is required',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const reference = paymentData.reference.trim();
  if (!/^[A-Za-z0-9_-]+$/.test(reference)) {
    return new Response(
      JSON.stringify({
        message: 'Invalid reference format',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  const paymentSuccessful = {
    success: true,
    message: 'Payment Successful',
    reference: reference,
  };
  const verifyUrl = `https://api.paystack.co/transaction/verify/${reference}`;
  if (!process.env.PAYSTACK_SECRET_KEY) {
    console.error('PAYSTACK_SECRET_KEY is missing.');
    return new Response(
      JSON.stringify({
        message: 'Payment verification is temporarily unavailable. Please try again later.',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  let paystackResponse;
  try {
    paystackResponse = await fetch(verifyUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        message: 'Payment verification is temporarily unavailable. Please try again later',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (paystackResponse.status >= 500) {
    return new Response(
      JSON.stringify({
        message: 'Payment verification is temporarily unavailable. Please try again later',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  console.log('PAYSTACK VERIFY HTTP STATUS:', paystackResponse.status);
  if (paystackResponse.ok === false) {
    return new Response(
      JSON.stringify({
        message:
          'Unable to verify payment at this time. Please contact support if the issue persists.',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let paystackData;
  try {
    paystackData = await paystackResponse.json();
    console.log('PAYSTACK TRANSACTION STATUS:', paystackData?.data?.status);
  } catch (error) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (!paystackData || typeof paystackData !== 'object' || Array.isArray(paystackData)) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (paystackData.status !== true) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (
    !paystackData.data ||
    typeof paystackData.data !== 'object' ||
    Array.isArray(paystackData.data)
  ) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (paystackData?.data?.reference !== reference) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (paystackData?.data?.currency !== 'NGN') {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (
    !paystackData.data.metadata ||
    typeof paystackData?.data?.metadata?.orderId !== 'string' ||
    !paystackData?.data?.metadata?.orderId.trim()
  ) {
    return new Response(
      JSON.stringify({
        message: "The payment couldn't be verified. Please try again later.",
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const id = paystackData.data.metadata.orderId.trim();
  let orderResult;
  try {
    orderResult = await dataBase.sql`
     SELECT
      total_amount,
      reference,
      payment_status,
      id,
      customer_name,
      email,
      phone,
      delivery_address
     FROM orders
     WHERE id = ${id}`;
  } catch (error) {
    console.error('FAILED ORDER LOOKUP:', error);
    return new Response(
      JSON.stringify({
        message: 'Payment verification is currently unavailable. Please try again later.',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (!orderResult || !Array.isArray(orderResult)) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment. Please try again later.',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (orderResult.length === 0) {
    return new Response(
      JSON.stringify({
        message: "We couldn't find the order associated with this payment.",
      }),
      {
        status: 404,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (orderResult[0].total_amount == null) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment. Please try again later.',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (!Number.isSafeInteger(orderResult[0].total_amount) || orderResult[0].total_amount <= 0) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment. Please try again later.',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  const trustedAmount = Number(orderResult[0].total_amount);
  if (!Number.isSafeInteger(trustedAmount) || trustedAmount <= 0) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  if (!Number.isSafeInteger(paystackData.data.amount) || paystackData.data.amount <= 0) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (paystackData.data.amount !== trustedAmount) {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (typeof paystackData.data.status !== 'string' || paystackData.data.status.trim() === '') {
    return new Response(
      JSON.stringify({
        message: 'Unable to verify payment at this time. Please try again later',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const paymentNotConfirmed = {
    success: false,
    message: 'Payment has not been confirmed. Please check again shortly',
    reference,
    status: paystackData.data.status,
  };
  const paymentFailed = {
    success: false,
    message: 'Payment failed. You can try again later',
    reference,
    status: paystackData.data.status,
  };
  if (paystackData.data.status === 'pending' || paystackData.data.status === 'ongoing') {
    return new Response(JSON.stringify(paymentNotConfirmed), {
      status: 202,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
  if (paystackData?.data?.status === 'failed') {
    let failedAttempt;
    try {
      failedAttempt = await dataBase.sql`
       UPDATE payment_attempts
        SET
         status = 'failed',
         updated_at = NOW()
        WHERE order_id = ${orderResult[0].id}
        AND reference = ${paystackData.data.reference}
        RETURNING id`;
      if (failedAttempt.length !== 1) {
        throw new Error('FAILED PAYMENT ATTEMPT UPDATE DID NOT MATCH ONE RECORD');
      }
    } catch (error) {
      console.error('FAILED PAYMENT ATTEMPT UPDATE ERROR:', error);
      return new Response(
        JSON.stringify({
          message: 'An error occurred while updating the payment attempt. Please try again later.',
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    return new Response(JSON.stringify(paymentFailed), {
      status: 400,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  if (paystackData.data.status === 'abandoned') {
    let abandonedAttempt;
    try {
      abandonedAttempt = await dataBase.sql`
       UPDATE payment_attempts
        SET
         status = 'unknown',
         updated_at = NOW()
        WHERE order_id = ${orderResult[0].id}
        AND reference = ${paystackData.data.reference}
        RETURNING id`;
      if (abandonedAttempt.length !== 1) {
        throw new Error('ABANDONED PAYMENT ATTEMPT UPDATE DID NOT MATCH ONE RECORD');
      }
    } catch (error) {
      console.error('ABANDONED PAYMENT ATTEMPT ERROR:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't update your payment record. Please contact support.",
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    return new Response(
      JSON.stringify({
        message: "Your payment was abandoned and couldn't be completed. You can try again later.",
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (paystackData.data.status !== 'success') {
    return new Response(
      JSON.stringify({
        message: 'Unable to confirm your payment status. Please try again later',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  let updateResult;
  try {
    updateResult = await dataBase.sql`
     UPDATE orders
     SET 
      reference = ${paystackData.data.reference},
      payment_status = 'success'
     WHERE id = ${orderResult[0].id}
     AND (
      reference IS NULL
      OR reference = ${paystackData.data.reference}
     )
     RETURNING id, reference, payment_status
     ;`;
    if (updateResult.length !== 1) {
      return new Response(
        JSON.stringify({
          message: 'Payment received, but order confirmation needs attention.',
        }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (error) {
    return new Response(
      JSON.stringify({
        message:
          'Your payment was received, but we could not update your order. Please contact support.',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let orderConfirmation = false;
  if (updateResult.length > 0) {
    orderConfirmation = true;
  }

  if (updateResult.length === 0) {
    let currentOrder;
    try {
      currentOrder = await dataBase.sql`
       SELECT reference, payment_status
       FROM orders
       WHERE id = ${orderResult[0].id}`;
    } catch (error) {
      return new Response(
        JSON.stringify({
          message:
            'Your payment was confirmed, but the order could not be updated. Please contact support.',
        }),
        {
          status: 503,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    if (currentOrder.length === 0) {
      return new Response(
        JSON.stringify({
          message:
            'Your payment was confirmed, but we could not confirm your order. Please contact support.',
        }),
        {
          status: 503,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    if (
      currentOrder[0].payment_status === 'success' &&
      currentOrder[0].reference === paystackData.data.reference
    ) {
      orderConfirmation = true;
    } else {
      return new Response(
        JSON.stringify({
          message:
            'Your payment was received, but we could not confirm the order update. Please contact support.',
        }),
        {
          status: 503,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  }
  if (!orderConfirmation) {
    return new Response(
      JSON.stringify({
        message:
          'Your payment was received, but we could not confirm your order. Please contact support.',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let paymentAttemptUpdate;
  let client;
  let transactionStarted = false;
  try {
    client = await dataBase.pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    paymentAttemptUpdate = await client.query(
      `UPDATE payment_attempts
         SET
          status = 'success',
          updated_at = NOW()
         WHERE order_id = $1
         AND reference = $2
         RETURNING id`,
      [orderResult[0].id, paystackData.data.reference]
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
    try {
      if (transactionStarted) {
        await client.query('ROLLBACK');
        transactionStarted = false;
      }
    } catch (rollbackError) {
      console.error('NOTIFICATION ATTEMPT ROLLBACK ERROR:', rollbackError);
    }
    console.error('PAYMENT ATTEMPT UPDATE ERROR:', error);
    return new Response(
      JSON.stringify({
        message:
          'Payment attempt was confirmed, but we could not update the payment record. Please contact support.',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } finally {
    client?.release();
  }

  // Trigger Telegram notification processing after the queue transaction commits.
  // Notification failure must never reverse or invalidate a confirmed payment.
  const workerSecret = process.env.TELEGRAM_WORKER_SECRET;
  if (!workerSecret) {
    console.error('TELEGRAM_WORKER_SECRET is missing; recovery schedule will process the queued notification.');
  } else {
    const workerUrl = new URL('/.netlify/functions/telegram-worker', req.url);
    const workerAbortController = new AbortController();
    const workerTimeout = setTimeout(() => workerAbortController.abort(), 8000);

    try {
      const workerResponse = await fetch(workerUrl, {
        method: 'POST',
        headers: {
          'x-gpwh-worker-secret': workerSecret,
        },
        signal: workerAbortController.signal,
      });

      if (!workerResponse.ok) {
        console.error('TELEGRAM WORKER TRIGGER RETURNED STATUS:', workerResponse.status);
      }
    } catch (error) {
      console.error('TELEGRAM WORKER TRIGGER FAILED; recovery schedule will process the queued notification:', error);
    } finally {
      clearTimeout(workerTimeout);
    }
  }

  return new Response(JSON.stringify(paymentSuccessful), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
};
