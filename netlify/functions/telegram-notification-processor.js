// Shared notification processor used by both the immediate worker and recovery schedule.
import { getDatabase } from '@netlify/database';

export async function processNotifications() {
  const dataBase = getDatabase();
  let notificationAttempts;
  let claimedAttempts;
  try {
    await dataBase.sql`
       WITH stale_attempts AS (
        UPDATE notification_attempts
       SET
        status = 'unknown',
        error_message = 'Worker timed out; Telegram delivery could not be confirmed.',
        updated_at = NOW()
       WHERE status = 'sending'
       AND COALESCE(last_heartbeat_at, processing_started_at) <= NOW() - INTERVAL '10 minutes'
       RETURNING payment_attempt_id
    )
      UPDATE payment_attempts
       SET
        notification_status = 'unknown',
        updated_at = NOW()
        WHERE id IN (
      SELECT DISTINCT payment_attempt_id
      FROM stale_attempts
    )
      AND notification_status <> 'sent'`;
    notificationAttempts = await dataBase.sql`
      SELECT 
       id,
       payment_attempt_id,
       attempt_number,
       status,
       created_at
      FROM notification_attempts
      WHERE status = 'pending'
      AND next_attempt_at <= NOW()
      ORDER BY created_at ASC
      LIMIT 5`;
    if (notificationAttempts.length === 0) {
      return new Response('No pending notifications.', {
        status: 200,
      });
    }
    for (const attempt of notificationAttempts) {
      let claimClient;
      try {
        claimClient = await dataBase.pool.connect();
        claimedAttempts = await claimClient.query(
          `UPDATE notification_attempts
          SET
           status = 'sending',
           processing_started_at = NOW(),
           last_heartbeat_at = NOW(),
           updated_at = NOW()
          WHERE id = $1
          AND
           status = 'pending'
          RETURNING id`,
          [attempt.id]
        );
        if (claimedAttempts.rows.length === 0) {
          continue;
        }
      } catch (error) {
        console.error('NOTIFICATION ATTEMPT UPDATE ERROR:', error);
        continue;
      } finally {
        if (claimClient) {
          claimClient.release();
          claimClient = null;
        }
      }
      let heartBeatInterval;
      heartBeatInterval = setInterval(
        async () => {
          let heartbeatClient;
          try {
            heartbeatClient = await dataBase.pool.connect();

            await heartbeatClient.query(
              `UPDATE notification_attempts
                SET last_heartbeat_at = NOW(),
                 updated_at = NOW()
                WHERE id = $1
                AND status = 'sending'`,
              [attempt.id]
            );
          } catch (error) {
            console.error('HEARTBEAT UPDATE ERROR:', error);
          } finally {
            heartbeatClient?.release();
          }
        },
        2 * 60 * 1000
      );
      try {
        let telegramMessage;
        let orderClient;
        try {
          orderClient = await dataBase.pool.connect();
          const orderDetails = await orderClient.query(
            `SELECT
             orders.customer_name,
             orders.email,
             orders.phone,
             orders.delivery_address,
             orders.reference,
             orders.total_amount,
             order_items.product_name,
             order_items.product_price,
             order_items.quantity
            FROM payment_attempts
            JOIN orders
            ON payment_attempts.order_id = orders.id
            JOIN order_items
            ON orders.id = order_items.order_id
            WHERE payment_attempts.id = $1
            AND payment_attempts.status = 'success';`,
            [attempt.payment_attempt_id]
          );
          if (orderDetails.rows.length === 0) {
            throw new Error('NO ORDER DETAILS FOUND FOR NOTIFICATION');
          }
          const customerName = orderDetails.rows[0].customer_name;
          const customerMail = orderDetails.rows[0].email;
          const customerPhone = orderDetails.rows[0].phone;
          const customerAddress = orderDetails.rows[0].delivery_address;
          const reference = orderDetails.rows[0].reference;
          const totalAmount = orderDetails.rows[0].total_amount;
          const productDetails = orderDetails.rows.map((product) => {
            return `${product.product_name} x ${product.quantity} - ${Number(product.product_price).toLocaleString('en-NG')}`;
          });
          const productList = productDetails.join('\n');
          telegramMessage = `🎉 New GPWH Order
           Name: ${customerName}
           Email: ${customerMail}
           Phone Number: ${customerPhone}
           Delivery Address: ${customerAddress}
           Reference Number: ${reference}
           Total Amount: ₦${(Number(totalAmount) / 100).toLocaleString('en-NG')}
           Product Details: ${productList}`;
        } catch (error) {
          console.error('ORDER DETAILS FETCH ERROR:', error);
          const transientErrorCodes = ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET'];
          const isNetworkError =
            typeof error.code === 'string' && transientErrorCodes.includes(error.code);
          const isTransientDatabaseError = Boolean(
            (error.code && typeof error.code === 'string' && error.code.startsWith('08')) ||
            isNetworkError
          );
          const nextAttemptNumber = attempt.attempt_number + 1;

          const shouldRetry = isTransientDatabaseError && nextAttemptNumber <= 6;

          const parentNotificationStatus = shouldRetry ? 'pending' : 'failed';

          let failureClient;
          let transactionStarted = false;
          try {
            failureClient = await dataBase.pool.connect();
            await failureClient.query('BEGIN');
            transactionStarted = true;
            const failedUpdateResult = await failureClient.query(
              `UPDATE notification_attempts
               SET
                 status = 'failed',
                 error_message = $1,
                 updated_at = NOW()
                 WHERE id = $2
                 AND status = 'sending'`,
              [error.message, attempt.id]
            );
            if (failedUpdateResult.rowCount !== 1) {
              throw new Error('FAILED NOTIFICATION ATTEMPT DID NOT AFFECT ONE RECORD');
            }
            if (shouldRetry) {
              const retryDelays = [60000, 120000, 300000, 600000, 1800000];

              const retryDelay = retryDelays[nextAttemptNumber - 2];

              const nextAttemptAt = new Date(Date.now() + retryDelay);

              const delayedRetry = await failureClient.query(
                `INSERT INTO notification_attempts(
                   payment_attempt_id,
                   attempt_number,
                   status,
                   next_attempt_at
                )
                 VALUES($1, $2, $3, $4)
                 RETURNING id`,
                [attempt.payment_attempt_id, nextAttemptNumber, 'pending', nextAttemptAt]
              );
              if (delayedRetry.rowCount !== 1) {
                throw new Error('DELAYED RETRY INSERT FAILED');
              }
            }
            const paymentStatusUpdate = await failureClient.query(
              `UPDATE payment_attempts
               SET
                 notification_status = $1,
                 updated_at = NOW()
               WHERE id = $2
               AND notification_status <> 'sent'`,
              [parentNotificationStatus, attempt.payment_attempt_id]
            );
            if (paymentStatusUpdate.rowCount !== 1) {
              throw new Error('PAYMENT NOTIFICATION ATTEMPT DID NOT AFFECT ONE RECORD');
            }
            await failureClient.query('COMMIT');
            transactionStarted = false;
          } catch (orderRetrievalError) {
            console.error('ORDER RETRIEVAL FAILURE UPDATE ERROR:', orderRetrievalError);
            try {
              if (transactionStarted) {
                await failureClient.query('ROLLBACK');
                transactionStarted = false;
              }
            } catch (rollbackError) {
              console.error('ORDER RETRIEVAL ROLLBACK ERROR:', rollbackError);
            }
          } finally {
            failureClient?.release();
          }
          continue;
        } finally {
          if (orderClient) {
            orderClient.release();
          }
        }

        let telegramResult;
        let telegramResponse;
        try {
          telegramResponse = await fetch(
            `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                chat_id: process.env.TELEGRAM_CHAT_ID,
                text: telegramMessage,
              }),
            }
          );
          telegramResult = await telegramResponse.json();
          if (!telegramResponse.ok || !telegramResult.ok) {
            throw new Error(telegramResult.description || 'TELEGRAM MESSAGE FAILED.');
          }
        } catch (telegramFetchError) {
          console.error('TELEGRAM FETCH ERROR:', telegramFetchError);
          let failureClient;
          let notificationStatus;
          let transactionStarted = false;

          if (
            (telegramResponse && telegramResponse.status >= 400 && telegramResponse.status < 500) ||
            telegramResult?.ok === false
          ) {
            notificationStatus = 'failed';
          } else {
            notificationStatus = 'unknown';
          }

          try {
            failureClient = await dataBase.pool.connect();
            await failureClient.query('BEGIN');
            transactionStarted = true;
            const notificationUpdate = await failureClient.query(
              `UPDATE notification_attempts
               SET
                 status = $1,
                 error_message = $2,
                 updated_at = NOW()
               WHERE id = $3
               AND status = 'sending'`,
              [notificationStatus, telegramFetchError.message, attempt.id]
            );

            if (notificationUpdate.rowCount !== 1) {
              throw new Error('NOTIFICATION ATTEMPT FAILED TO UPDATE ONE RECORD');
            }
            const isRateLimited = telegramResponse && telegramResponse.status === 429;

            const nextAttemptNumber = attempt.attempt_number + 1;

            const shouldRetry =
              notificationStatus === 'failed' && isRateLimited && nextAttemptNumber <= 6;

            const parentNotificationStatus = shouldRetry ? 'pending' : notificationStatus;

            if (shouldRetry) {
              const retryDelays = [60000, 120000, 300000, 600000, 1800000];

              const retryAfterSeconds = Number(telegramResult?.parameters?.retry_after);

              const telegramRetryDelay = retryAfterSeconds * 1000;

              const validTelegramRetryDelay =
                Number.isFinite(telegramRetryDelay) && telegramRetryDelay > 0
                  ? telegramRetryDelay
                  : 0;

              const predefinedRetryDelay = retryDelays[nextAttemptNumber - 2];

              const retryDelay = Math.max(predefinedRetryDelay, validTelegramRetryDelay);

              const nextAttemptAt = new Date(Date.now() + retryDelay);

              const delayedRetry = await failureClient.query(
                `INSERT INTO notification_attempts(
                  payment_attempt_id,
                  attempt_number,
                  status,
                  next_attempt_at
              )
                 VALUES($1, $2, $3, $4)
                 RETURNING id`,
                [attempt.payment_attempt_id, nextAttemptNumber, 'pending', nextAttemptAt]
              );

              if (delayedRetry.rowCount !== 1) {
                throw new Error('DELAYED RETRY INSERT FAILED TO INSERT ONE RECORD');
              }
            }

            const notificationStatusUpdate = await failureClient.query(
              `UPDATE payment_attempts
                SET
                  notification_status = $1,
                  updated_at = NOW()
                  WHERE id = $2
                  AND notification_status <> 'sent'`,
              [parentNotificationStatus, attempt.payment_attempt_id]
            );
            if (notificationStatusUpdate.rowCount === 0) {
              const existingNotification = await failureClient.query(
                `SELECT notification_status
                 FROM payment_attempts
                 WHERE id = $1`,
                [attempt.payment_attempt_id]
              );
              if (existingNotification.rows.length === 0) {
                throw new Error('PARENT PAYMENT RECORD NOT FOUND');
              }
              if (existingNotification.rows[0].notification_status === 'sent') {
                throw new Error('PARENT ALREADY SENT; ROLLING BACK RETRY');
              } else {
                throw new Error('PARENT NOTIFICATION STATUS IS NOT SENT');
              }
            }

            await failureClient.query('COMMIT');
            transactionStarted = false;
          } catch (error) {
            console.error('TELEGRAM FAILURE UPDATE ERROR:', error);
            if (transactionStarted) {
              try {
                await failureClient.query('ROLLBACK');
                transactionStarted = false;
              } catch (rollbackError) {
                console.error('TELEGRAM FAILURE ROLLBACK ERROR:', rollbackError);
              }
            }
          } finally {
            failureClient?.release();
          }
          continue;
        }

        let successClient;
        let transactionStarted = false;
        try {
          successClient = await dataBase.pool.connect();
          await successClient.query('BEGIN');
          transactionStarted = true;
          const notificationUpdate = await successClient.query(
            `UPDATE notification_attempts
            SET
              status = 'sent',
              telegram_message_id = $1,
              telegram_response = $2,
              updated_at = NOW()
            WHERE id = $3
            AND status = 'sending'`,
            [telegramResult.result.message_id, telegramResult, attempt.id]
          );
          if (notificationUpdate.rowCount !== 1) {
            throw new Error('NOTIFICATION UPDATE DID NOT MATCH A RECORD');
          }
          const notificationStatusUpdate = await successClient.query(
            `UPDATE payment_attempts
            SET
              notification_status = 'sent',
              notification_sent_at = NOW(),
              updated_at = NOW()
            WHERE id = $1
            AND notification_status <> 'sent'`,
            [attempt.payment_attempt_id]
          );
          if (notificationStatusUpdate.rowCount !== 1) {
            throw new Error('NOTIFICATION STATUS UPDATE DID NOT MATCH A RECORD');
          }
          await successClient.query('COMMIT');
          transactionStarted = false;
        } catch (error) {
          try {
            if (transactionStarted) {
              await successClient.query('ROLLBACK');
              transactionStarted = false;
            }
          } catch (rollbackError) {
            console.error('NOTIFICATION TRANSACTION ROLLBACK ERROR:', rollbackError);
          }
          console.error('NOTIFICATION TRANSACTION ERROR:', error);
        } finally {
          successClient?.release();
        }
      } catch (updateError) {
        let errorClient;
        let transactionStarted = false;
        try {
          errorClient = await dataBase.pool.connect();
          await errorClient.query('BEGIN');
          transactionStarted = true;
          const notificationUpdate = await errorClient.query(
            `UPDATE notification_attempts
              SET
               status = 'unknown',
               error_message = $1,
               updated_at = NOW()
               WHERE id = $2
               AND status = 'sending'`,
            [updateError.message, attempt.id]
          );
          if (notificationUpdate.rowCount !== 1) {
            throw new Error('NOTIFICATION ATTEMPT UPDATE FAILED');
          }
          const paymentStatusUpdate = await errorClient.query(
            `UPDATE payment_attempts
               SET
                notification_status = 'unknown',
                updated_at = NOW()
               WHERE id = $1
               AND notification_status <> 'sent'`,
            [attempt.payment_attempt_id]
          );
          if (paymentStatusUpdate.rowCount !== 1) {
            throw new Error('PAYMENT NOTIFICATION STATUS UPDATE FAILED');
          }
          await errorClient.query('COMMIT');
          transactionStarted = false;
        } catch (error) {
          console.error('NOTIFIFCATION FAILURE UPDATE ERROR:', error);
          try {
            if (transactionStarted) {
              await errorClient.query('ROLLBACK');
              transactionStarted = false;
            }
          } catch (rollbackError) {
            console.error('NOTIFICATION ATTEMPT UPDATE DID NOT MATCH A RECORD:', rollbackError);
          }
        } finally {
          errorClient?.release();
        }
      } finally {
        clearInterval(heartBeatInterval);
      }
    }
    return new Response('Notification processing completed.', {
      status: 200,
    });
  } catch (error) {
    console.error('NOTIFICATION ATTEMPT UPDATE ERROR:', error);
    return new Response('Notification worker failed', {
      status: 500,
    });
  }
};
