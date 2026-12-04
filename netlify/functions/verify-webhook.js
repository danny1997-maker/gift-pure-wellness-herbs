import { createHmac, timingSafeEqual } from 'node:crypto';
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
  if (status === 'failed') {
    return new Response('Transaction failed', {
      status: 200,
    });
  }
  if (status !== 'success') {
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
  if (
    orderResult[0].payment_status === 'success' &&
    orderResult[0].reference === normalizedReference
  ) {
    return new Response('Payment successful', {
      status: 200,
    });
  }
  if (orderResult[0].reference && orderResult[0].reference !== normalizedReference) {
    return new Response('Transaction reference conflict', {
      status: 409,
    });
  }
  let updateResult;
  try {
    updateResult = await dataBase.sql`
    UPDATE orders
    SET 
     reference = ${normalizedReference},
     payment_status = 'success'
    WHERE id = ${orderId} 
    AND (
    reference IS NULL
    OR reference = ${normalizedReference}
    )
    RETURNING id, reference, payment_status;`;
  } catch (error) {
    console.error('DATABASE UPDATE ERROR:', error);
    return new Response('Payment processing temporarily unavailable', {
      status: 503,
    });
  }
  let currentOrderResult;
  if (updateResult.length === 0) {
    try {
      currentOrderResult = await dataBase.sql`
     SELECT id, reference, payment_status
     FROM orders
     WHERE id = ${orderId}`;
    } catch (error) {
      console.error('DATABASE SELECT ERROR:', error);
      return new Response('Payment processing is temporarily unavailable.', {
        status: 503,
      });
    }

    if (currentOrderResult.length === 0) {
      return new Response('Order not found', {
        status: 404,
      });
    }

    if (
      currentOrderResult[0].payment_status === 'success' &&
      currentOrderResult[0].reference === normalizedReference
    ) {
      return new Response('Payment successful', {
        status: 200,
      });
    }

    return new Response('Invalid order state', {
      status: 409,
    });
  }
  return new Response('Payment successful', {
    status: 200,
  });
};
