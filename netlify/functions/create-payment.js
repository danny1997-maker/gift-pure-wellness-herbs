// IMPORTING DATABASE FROM NETLIFY
import { getDatabase } from '@netlify/database';
// CREATING A VARIABLE FOR THE DATABASE AND PASSING THE DATABASE INTO IT
const dataBase = getDatabase();
// Exporting the Netlify Function handler and making it asynchronous so it can perform asynchronous operations such as reading the request and querying the database.
export default async (req) => {
  // Checking a condition to ensure the req type is Post only
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({
        message: 'Method not allowed',
      }),
      {
        status: 405,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  // Read the JSON body sent with the HTTP request and convert it into a JavaScript object
  let orderData;
  try {
    orderData = await req.json();
  } catch {
    return new Response(
      JSON.stringify({
        message: 'Invalid JSON request body',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (!orderData || typeof orderData !== 'object' || Array.isArray(orderData)) {
    return new Response(
      JSON.stringify({
        message: 'Invalid order data',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Checking a condition to ensure the customer information is entered
  if (
    !orderData.customerInformation ||
    typeof orderData.customerInformation !== 'object' ||
    Array.isArray(orderData.customerInformation)
  ) {
    return new Response(
      JSON.stringify({
        message: 'Customer information is required',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
    return new Response(
      JSON.stringify({
        message: 'Your cart is empty or contains invalid order data.',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const customerName = orderData.customerInformation.name;
  const customerEmail = orderData.customerInformation.email;
  const customerNumber = orderData.customerInformation.tel;
  const customerAddress = orderData.customerInformation.address;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^(0\d{10}|\+234\d{10})$/;

  if (typeof customerName !== 'string' || !customerName.trim()) {
    return new Response(
      JSON.stringify({
        message: 'Customer name is required',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (typeof customerEmail !== 'string' || !emailPattern.test(customerEmail.trim())) {
    return new Response(
      JSON.stringify({
        message: 'A valid email address is required',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (typeof customerNumber !== 'string' || !phonePattern.test(customerNumber.trim())) {
    return new Response(
      JSON.stringify({
        message: 'A telephone number is required',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (typeof customerAddress !== 'string' || !customerAddress.trim()) {
    return new Response(
      JSON.stringify({
        message: 'A delivery address is required',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Creating a variable and passing an array method which meets a certain condition
  const invalidItems = orderData.items.some((item) => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      return true;
    }
    return false;
  });
  // Checking if the items contains a valid object
  if (invalidItems) {
    return new Response(
      JSON.stringify({
        message: 'Each order item must be a valid object',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  // Creating a variable and checking if the items has a product id and a product quantity
  const invalidProduct = orderData.items.some((item) => {
    if (!item.productId || !item.productQuantity) {
      return true;
    }
    return false;
  });
  if (invalidProduct) {
    return new Response(
      JSON.stringify({
        message: 'Each item must have a product ID and quantity',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const invalidProductId = orderData.items.some((item) => {
    if (typeof item.productId !== 'string' || item.productId.trim() === '') {
      return true;
    }
    return false;
  });
  if (invalidProductId) {
    return new Response(
      JSON.stringify({
        message: 'Each product ID must be a non-empty string',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  // CREATING A VARIABLE TO STORE AND RETURN THE PAYMENT WHEN THE QUANTITY IS LESS THAN 0, IF THE QUANTITY IS AN INTEGER, AND IF THE QUANTITY PER PRODUCT IS MORE THAN 10
  const invalidQuantity = orderData.items.some((quantity) => {
    return (
      quantity.productQuantity <= 0 ||
      !Number.isInteger(quantity.productQuantity) ||
      quantity.productQuantity > 10
    );
  });
  // CONDITIONING THE QUANTITY AND RETURNING AN ALERT IF THE QUANTITY DOESN'T MEET REQUIREMENTS
  if (invalidQuantity) {
    return new Response(
      JSON.stringify({
        message: 'Each product must be an integer between 1 and 10',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Creating a variable then remove any duplicate order and then turn the result into an array
  const uniqueProductIds = new Set(orderData.items.map((orderItem) => orderItem.productId));
  // Converts the Set into an array, then uses map() to create an array of database query Promises, one for each unique product ID.
  const getData = [...uniqueProductIds].map((productId) => {
    return dataBase.pool.query(
      `SELECT
       id,
       name,
       price
      FROM products
      WHERE id = $1`,
      [productId]
    );
  });
  // Wait for all of the database query Promises to resolve and collect their results into an array.
  let returnData;
  try {
    returnData = await Promise.all(getData);
  } catch (error) {
    return new Response(
      JSON.stringify({
        message: "We couldn't retrieve the products right now. Please try again later.",
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Extracts the rows array from each database query result and combines them into a single flat array of product objects.
  const databaseProducts = returnData.flatMap((results) => results.rows);
  // CREATING A VARIABLE TO MAP SOME ITEMS AND CREATE AN ARRAY WITH THOSE ITEMS
  const getProducts = orderData.items.map((orderItem) => {
    // CREATING A VARIABLE TO FIND THE DATABASE ID
    return databaseProducts.find((databaseProduct) => {
      return orderItem.productId === databaseProduct.id;
    });
  });
  // CREATING A VARIABLE TO STORE INFORMATION THAT MET A REQUIREMENT
  const undefinedProducts = getProducts.some((product) => {
    // CONDITIONING THE PRODUCTS TO KNOW IF THE PRODUCT DOESN'T EXIST
    if (product === undefined) {
      // RETURNING THE PRODUCT THAT DOESN'T EXIST
      return true;
    }
  });
  // One or more product IDs supplied by the customer don't exist in our database.
  if (undefinedProducts) {
    return new Response(
      JSON.stringify({
        message: 'One or more products could not be found',
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // CREATING A VARIABLE TO STORE THE PRODUCTS THAT MEET THE REQUIREMENTS, FINDING A PRODUCT WITH THE ID OF THE PRODUCT, RETURNING THE PRODUCT WITH THE MATCHING ID, MULTIPLYING THE QUANTITY AND THE PRICE, AND RETURN THE FINAl ORDER TOTAL THAT WAS ACCUMULATED
  let finalProduct;
  try {
    finalProduct = orderData.items.reduce((accumulator, orderItem, index) => {
      const matchingProducts = getProducts[index];
      const subTotal = matchingProducts.price * orderItem.productQuantity;
      return accumulator + subTotal;
    }, 0);
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({
        message: "We couldn't calculate your order total. Please try again.",
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  if (!Number.isSafeInteger(finalProduct) || finalProduct <= 0) {
    return new Response(
      JSON.stringify({
        message: "We couldn't calculate your order total. Please try again.",
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let orderId;
  let paystackData;
  let paystackResponse;
  let client;
  let transactionStarted = false;
  let commitAttempted = false;
  let paymentAttemptId;
  // Creating a variable and storing inside it the trusted amount
  const totalAmount = finalProduct * 100;
  if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
    return new Response(
      JSON.stringify({
        message: "We couldn't calculate your order total. Please try again.",
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
  const paymentStatus = 'pending';
  const orderStatus = 'pending';
  // Using try and catch to store the customer information, payment status, order status and logging any error
  try {
    client = await dataBase.pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    const orderResult = await client.query(
      `INSERT INTO orders(
        customer_name,
        reference,
        email,
        phone,
        delivery_address,
        total_amount,
        payment_status,
        order_status
      )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id`,
      [
        customerName,
        null, // Placeholder for reference, will be updated later
        customerEmail,
        customerNumber,
        customerAddress,
        totalAmount,
        paymentStatus,
        orderStatus,
      ]
    );
    orderId = orderResult.rows[0].id;
    for (const orderItem of orderData.items) {
      const findProducts = getProducts.find((product) => {
        return product.id === orderItem.productId;
      });

      if (!findProducts) {
        throw new Error('Product not found');
      }

      await client.query(
        `
       INSERT INTO order_items (
       order_id,
       product_id,
       product_name,
       product_price,
       quantity
      )
       VALUES($1, $2, $3, $4, $5)`,
        [orderId, findProducts.id, findProducts.name, findProducts.price, orderItem.productQuantity]
      );
    }

    const paymentAttemptResult = await client.query(
      `INSERT INTO payment_attempts(
         order_id,
         amount
         )
         VALUES ($1, $2)
         RETURNING id`,
      [orderId, totalAmount]
    );
    paymentAttemptId = paymentAttemptResult.rows[0].id;
    commitAttempted = true;
    await client.query('COMMIT');
    transactionStarted = false;
  } catch (error) {
    console.error('ORDER TRANSACTION ERROR:', error);
    console.error('COMMIT ATTEMPTED:', commitAttempted);
    try {
      if (client && transactionStarted) {
        await client.query('ROLLBACK');
        transactionStarted = false;
      }
    } catch (rollbackError) {
      console.error('ORDER ROLLBACK ERROR:', rollbackError);
    }
    return new Response(
      JSON.stringify({
        message: "We couldn't save your order. Please try again later",
        code: 'PRE_INIT_FAILED',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } finally {
    if (client) {
      client.release();
    }
  }

  try {
    paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: customerEmail,
        amount: String(totalAmount),
        callback_url: `${process.env.URL || 'http://localhost:8888'}/payment-callback.html`,
        metadata: {
          orderId,
        },
      }),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      console.error('PAYMENT INITIALIZATION TIMEOUT:', error);
    }
    let timeoutClient;
    try {
      timeoutClient = await dataBase.pool.connect();
      const timeoutResult = await timeoutClient.query(
        `UPDATE payment_attempts
        SET 
         initialization_status = 'unknown',
         updated_at = NOW()
        WHERE id = $1`,
        [paymentAttemptId]
      );
      if (timeoutResult.rowCount !== 1) {
        throw new Error('Failed to mark payment initialization as unknown.');
      }
    } catch (databaseError) {
      console.error('FAILED TO UPDATE TIMEOUT STATUS:', databaseError);
      return new Response(
        JSON.stringify({
          message:
            'We could not confirm the payment initialization status. Please contact support before trying again.',
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (timeoutClient) {
        timeoutClient.release();
      }
    }
    return new Response(
      JSON.stringify({
        message:
          'We could not confirm whether your payment was initialized. Please contact support before trying again.',
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let paystackReplyClient;
  let updateResponse;
  try {
    paystackData = await paystackResponse.json();
  } catch (error) {
    try {
      paystackReplyClient = await dataBase.pool.connect();
      updateResponse = await paystackReplyClient.query(
        `UPDATE payment_attempts
          SET initialization_status = 'unknown',
          updated_at = NOW()
          WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateResponse.rowCount !== 1) {
        throw new Error('Invalid paystack response');
      }
    } catch (responseError) {
      console.error('FAILED TO RECORD UNKNOWN INITIALIZATION STATUS:', responseError);
      return new Response(
        JSON.stringify({
          message:
            "We couldn't initialize your payment. Please contact support before trying again",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (paystackReplyClient) {
        paystackReplyClient.release();
      }
    }
    console.error('INVALID PAYSTACK RESPONSE:', error);
    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let invalidDataClient;
  let updateValidData;
  if (!paystackData || typeof paystackData !== 'object' || Array.isArray(paystackData)) {
    try {
      invalidDataClient = await dataBase.pool.connect();
      updateValidData = await invalidDataClient.query(
        `UPDATE payment_attempts
          SET 
           initialization_status = 'unknown',
           updated_at = NOW()
          WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateValidData.rowCount !== 1) {
        throw new Error('Invalid paystack data');
      }
    } catch (error) {
      console.error('INVALID PAYSTACK DATA:', error);
      return new Response(
        JSON.stringify({
          message: 'Invalid data received. Please try again later',
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (invalidDataClient) {
        invalidDataClient.release();
      }
    }

    return new Response(
      JSON.stringify({
        message: 'Invalid data received. Please try again later',
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Checking to see if paystack response is okay
  let paystackResponseClient;
  let updateResult;

  if (paystackResponse.status >= 500) {
    try {
      paystackResponseClient = await dataBase.pool.connect();
      updateResult = await paystackResponseClient.query(
        `UPDATE payment_attempts
          SET initialization_status = 'unknown',
          updated_at = NOW()
          WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateResult.rowCount !== 1) {
        throw new Error('Failed to record unknown initialization status');
      }
    } catch (error) {
      console.error('FAILED TO RECORD UNKNOWN INITIALIZATION STATUS:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (paystackResponseClient) {
        paystackResponseClient.release();
      }
    }

    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let paystackMessageClient;
  let updatePaystack;
  let paystackMessage;
  let paystackDataClient;
  let updatePaystackData;
  let fallbackMessageClient;
  let updateFallbackMessage;

  if (paystackResponse.status >= 400 && paystackResponse.status < 500) {
    paystackMessage = paystackData.message;

    if (paystackData.status !== false) {
      try {
        paystackDataClient = await dataBase.pool.connect();
        updatePaystackData = await paystackDataClient.query(
          `UPDATE payment_attempts
            SET
            initialization_status = 'unknown',
            failure_reason = 'Paystack returned an inconclusive response',
            updated_at = NOW()
            WHERE id = $1`,
          [paymentAttemptId]
        );
        if (updatePaystackData.rowCount !== 1) {
          throw new Error('Failed to update paystack data');
        }
      } catch (error) {
        console.error('FAILED TO UPDATE PAYSTACK DATA:', error);
        return new Response(
          JSON.stringify({
            message: "We couldn't prepare your payment. Please try again later.",
            code: 'PAYMENT_INIT_UNKNOWN',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (paystackDataClient) {
          paystackDataClient.release();
        }
      }

      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    if (!paystackMessage || typeof paystackMessage !== 'string' || !paystackMessage.trim()) {
      try {
        fallbackMessageClient = await dataBase.pool.connect();
        updateFallbackMessage = await fallbackMessageClient.query(
          `UPDATE payment_attempts
            SET
             initialization_status = 'unknown',
             failure_reason = 'Paystack returned an incomplete response.',
             updated_at = NOW()
            WHERE id = $1`,
          [paymentAttemptId]
        );
        if (updateFallbackMessage.rowCount !== 1) {
          throw new Error('Failed to update fallback message.');
        }
      } catch (error) {
        console.error('FAILED TO RECORD INCOMPLETE PAYSTACK RESPONSE:', error);
        return new Response(
          JSON.stringify({
            message: "We couldn't prepare your payment. Please try again later.",
            code: 'PAYMENT_INIT_UNKNOWN',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (fallbackMessageClient) {
          fallbackMessageClient.release();
        }
      }
      return new Response(
        JSON.stringify({
          message: 'Invalid paystack message. Please try again later.',
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    try {
      paystackMessageClient = await dataBase.pool.connect();
      updatePaystack = await paystackMessageClient.query(
        `UPDATE payment_attempts
          SET
           initialization_status = 'failed',
           failure_reason = $1,
           updated_at = NOW()
          WHERE id = $2`,
        [paystackMessage.trim(), paymentAttemptId]
      );
      if (updatePaystack.rowCount !== 1) {
        throw new Error('Failed to update paystack message');
      }
    } catch (error) {
      console.error('FAILED TO UPDATE PAYSTACK MESSAGE:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_FAILED',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (paystackMessageClient) {
        paystackMessageClient.release();
      }
    }

    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_FAILED',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let unknownClient;
  let unknownUpdate;
  if (typeof paystackData.status !== 'boolean') {
    try {
      unknownClient = await dataBase.pool.connect();
      unknownUpdate = await unknownClient.query(
        `UPDATE payment_attempts
            SET
            initialization_status = 'unknown',
            failure_reason = 'Paystack returned an unexpected status value.',
            updated_at = NOW()
            WHERE id = $1`,
        [paymentAttemptId]
      );
      if (unknownUpdate.rowCount !== 1) {
        throw new Error('Failed to update paystack data');
      }
    } catch (error) {
      console.error('FAILED TO RECORD UNKNOWN INITIALIZATION STATUS:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (unknownClient) {
        unknownClient.release();
      }
    }

    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let responseMessageClient;
  let updateResponseMessage;
  let fallbackResponseClient;
  let updateFinalMessage;
  if (paystackData.status === false) {
    if (
      !paystackData.message ||
      typeof paystackData.message !== 'string' ||
      !paystackData.message.trim()
    ) {
      try {
        responseMessageClient = await dataBase.pool.connect();
        updateResponseMessage = await responseMessageClient.query(
          `UPDATE payment_attempts
            SET
             initialization_status = 'failed',
             failure_reason = 'Paystack initialization failed without a valid error message.',
             updated_at = NOW()
            WHERE id = $1`,
          [paymentAttemptId]
        );
        if (updateResponseMessage.rowCount !== 1) {
          throw new Error('Failed to update paystack message');
        }
      } catch (error) {
        console.error('FAILED TO UPDATE PAYSTACK MESSAGE:', error);
        return new Response(
          JSON.stringify({
            message:
              "We couldn't record the payment initialization failure. Please try again later.",
            code: 'PAYMENT_INIT_FAILED',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (responseMessageClient) {
          responseMessageClient.release();
        }
      }
    } else {
      try {
        fallbackResponseClient = await dataBase.pool.connect();
        updateFinalMessage = await fallbackResponseClient.query(
          `UPDATE payment_attempts
            SET
             initialization_status = 'failed',
             failure_reason = $1,
             updated_at = NOW()
            WHERE id = $2`,
          [paystackData.message.trim(), paymentAttemptId]
        );
        if (updateFinalMessage.rowCount !== 1) {
          throw new Error('Failed to update paystack message');
        }
      } catch (errorResponse) {
        console.error('FAILED TO UPDATE PAYSTACK MESSAGE:', errorResponse);
        return new Response(
          JSON.stringify({
            message:
              "We couldn't record the payment initialization failure. Please try again later.",
            code: 'PAYMENT_INIT_FAILED',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (fallbackResponseClient) {
          fallbackResponseClient.release();
        }
      }
    }
    return new Response(
      JSON.stringify({
        message: "Paystack couldn't initialize your payment. Please try again later.",
        code: 'PAYMENT_INIT_FAILED',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let successfulResponseClient;
  let updateSuccessResponse;
  if (paystackData.status === true) {
    if (
      !paystackData.data ||
      typeof paystackData.data !== 'object' ||
      Array.isArray(paystackData.data)
    ) {
      try {
        successfulResponseClient = await dataBase.pool.connect();
        updateSuccessResponse = await successfulResponseClient.query(
          `UPDATE payment_attempts
            SET
             initialization_status = 'unknown',
             failure_reason = 'Paystack returned an incomplete response.',
             updated_at = NOW()
            WHERE id = $1`,
          [paymentAttemptId]
        );
        if (updateSuccessResponse.rowCount !== 1) {
          throw new Error('Failed to record unknown initialization status');
        }
      } catch (error) {
        console.error('FAILED TO RECORD UNKNOWN INITIALIZATION STATUS:', error);
        return new Response(
          JSON.stringify({
            message: "We couldn't prepare your payment. Please try again later.",
            code: 'PAYMENT_INIT_UNKNOWN',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (successfulResponseClient) {
          successfulResponseClient.release();
        }
      }
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  }

  let invalidReferenceClient;
  let updateReferenceClient;
  if (
    !paystackData.data.reference ||
    typeof paystackData.data.reference !== 'string' ||
    !paystackData.data.reference.trim()
  ) {
    try {
      invalidReferenceClient = await dataBase.pool.connect();
      updateReferenceClient = await invalidReferenceClient.query(
        `UPDATE payment_attempts
          SET
           initialization_status = 'unknown',
           failure_reason = 'Paystack returned an invalid transaction reference',
           updated_at = NOW()
          WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateReferenceClient.rowCount !== 1) {
        throw new Error('Failed to record invalid transaction reference');
      }
    } catch (error) {
      console.error('FAILED TO RECORD INVALID REFERENCE:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (invalidReferenceClient) {
        invalidReferenceClient.release();
      }
    }
    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  let checkoutUrl;
  let invalidAuthorizationUrlClient;
  let updateAuthorizationUrl;
  let invalidUrlClient;
  let updateUrl;
  if (
    !paystackData.data.authorization_url ||
    typeof paystackData.data.authorization_url !== 'string' ||
    !paystackData.data.authorization_url.trim()
  ) {
    try {
      invalidAuthorizationUrlClient = await dataBase.pool.connect();
      updateAuthorizationUrl = await invalidAuthorizationUrlClient.query(
        `UPDATE payment_attempts
            SET
             initialization_status = 'unknown',
             failure_reason = 'Paystack returned an invalid authorization url',
             updated_at = NOW()
            WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateAuthorizationUrl.rowCount !== 1) {
        throw new Error('Failed to record invalid authorization url');
      }
    } catch (error) {
      console.error('FAILED TO RECORD INVALID AUTHORIZATION URL:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (invalidAuthorizationUrlClient) {
        invalidAuthorizationUrlClient.release();
      }
    }
    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } else {
    try {
      checkoutUrl = new URL(paystackData.data.authorization_url);
    } catch (error) {
      console.error('INVALID AUTHORIZATION URL FORMAT:', error);
      try {
        invalidUrlClient = await dataBase.pool.connect();
        updateUrl = await invalidUrlClient.query(
          `UPDATE payment_attempts
            SET
             initialization_status = 'unknown',
             failure_reason = 'Paystack returned an invalid authorization url',
             updated_at = NOW()
            WHERE id = $1`,
          [paymentAttemptId]
        );
        if (updateUrl.rowCount !== 1) {
          throw new Error('Failed to record invalid authorization url');
        }
      } catch (invalidError) {
        console.error('FAILED TO RECORD INVALID AUTHORIZATION URL:', invalidError);
        return new Response(
          JSON.stringify({
            message: "We couldn't prepare your payment. Please try again later.",
            code: 'PAYMENT_INIT_UNKNOWN',
          }),
          {
            status: 502,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      } finally {
        if (invalidUrlClient) {
          invalidUrlClient.release();
        }
      }
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  }

  let checkoutUrlClient;
  let updateCheckoutUrl;
  if (
    checkoutUrl.protocol !== 'https:' ||
    checkoutUrl.hostname !== 'checkout.paystack.com' ||
    checkoutUrl.username ||
    checkoutUrl.password
  ) {
    try {
      checkoutUrlClient = await dataBase.pool.connect();
      updateCheckoutUrl = await checkoutUrlClient.query(
        `UPDATE payment_attempts
        SET
         initialization_status = 'unknown',
         failure_reason = 'Invalid paystack authorization url',
         updated_at = NOW()
         WHERE id = $1`,
        [paymentAttemptId]
      );
      if (updateCheckoutUrl.rowCount !== 1) {
        throw new Error('Failed to record invalid authorization url');
      }
    } catch (error) {
      console.error('FAILED TO RECORD INVALID AUTHORIZATION URL:', error);
      return new Response(
        JSON.stringify({
          message: "We couldn't prepare your payment. Please try again later.",
          code: 'PAYMENT_INIT_UNKNOWN',
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } finally {
      if (checkoutUrlClient) {
        checkoutUrlClient.release();
      }
    }
    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please try again later.",
        code: 'PAYMENT_INIT_UNKNOWN',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Creating a variable to store the reference number from paystack
  const paystackReference = paystackData.data.reference.trim();
  // Creating a variable to store paystack's authorization url
  let authorizationUrl;
  authorizationUrl = checkoutUrl.href;

  // Creating a function to handle the payment if it fails
  const initialization_status = 'success';
  try {
    let updateClient;
    let updateResult;
    try {
      updateClient = await dataBase.pool.connect();
      updateResult = await updateClient.query(
        `UPDATE payment_attempts
        SET
         reference = $1,
         authorization_url = $2,
         initialization_status = $3,
         updated_at = NOW()
         WHERE id = $4`,
        [paystackReference, authorizationUrl, initialization_status, paymentAttemptId]
      );
      if (updateResult.rowCount !== 1) {
        throw new Error('Payment attempt update affected an unexpected number of rows.');
      }
    } catch (error) {
      let retryClient;
      try {
        retryClient = await dataBase.pool.connect();
        const existingPaymentAttempt = await retryClient.query(
          `SELECT
          id,
          reference,
          authorization_url,
          initialization_status,
          amount
          FROM payment_attempts
          WHERE id = $1
          AND amount = $2`,
          [paymentAttemptId, totalAmount]
        );

        if (existingPaymentAttempt.rows.length === 0) {
          throw new Error('Payment attempt not found or amount mismatch');
        }

        const recoveredAmount = Number(existingPaymentAttempt.rows[0].amount);
        if (!Number.isSafeInteger(recoveredAmount) || recoveredAmount !== totalAmount) {
          throw new Error('Payment attempt amount mismatch');
        }

        if (
          existingPaymentAttempt.rows[0].reference !== paystackReference ||
          existingPaymentAttempt.rows[0].authorization_url !== authorizationUrl ||
          existingPaymentAttempt.rows[0].initialization_status !== 'success'
        ) {
          throw new Error('Payment attempt recovery failed');
        }
        authorizationUrl = existingPaymentAttempt.rows[0].authorization_url;
      } catch (recoveryError) {
        console.error('DATABASE RETRY ERROR:', recoveryError);
        throw new Error("We couldn't recover your payment attempt. Please try again later.", {
          cause: recoveryError,
        });
      } finally {
        if (retryClient) {
          retryClient.release();
        }
      }
    } finally {
      if (updateClient) {
        updateClient.release();
      }
    }
  } catch (mainError) {
    console.error('PAYMENT ATTEMPT UPDATE ERROR:', mainError);
    return new Response(
      JSON.stringify({
        message: "We couldn't prepare your payment. Please contact support before trying again.",
        code: 'PAYMENT_INIT_UNKNOWN',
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
      authorizationUrl,
      reference: paystackReference,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
};
