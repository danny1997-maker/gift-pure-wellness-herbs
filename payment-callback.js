const paymentDescription = document.querySelector('.paymentDescription');
const paymentReference = document.querySelector('.paymentReference');
const orderMessage = document.querySelector('.orderMessage');
const backToShop = document.querySelector('#backToShop');
const waitForRetry = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 3000);
  });
};
const enableShoppingLink = () => {
  backToShop.removeAttribute('aria-disabled');
  backToShop.removeAttribute('tabindex');
  backToShop.setAttribute('href', 'shop.html');
};
let retryCount = 0;
const maxRetries = 5;
let reference;
async function verifyPayment() {
  console.log('VERIFY PAYMENT FUNCTION STARTED');
  const params = new URLSearchParams(window.location.search);

  reference = params.get('reference');
  if (!reference) {
    orderMessage.textContent = '';
    paymentDescription.textContent =
      'Payment reference is missing. Please return to checkout or contact support.';
    enableShoppingLink();
    return;
  }
  try {
    const verifyResponse = await fetch('/.netlify/functions/verify-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reference }),
    });
    if (verifyResponse.status === 202) {
      orderMessage.textContent = '';
      if (retryCount < maxRetries) {
        retryCount++;
        await waitForRetry();
        return await verifyPayment();
      } else {
        paymentDescription.textContent = 'Payment is still being confirmed. Please try again later';
        enableShoppingLink();
        paymentReference.textContent = reference;
        return;
      }
    }
    if (!verifyResponse.ok) {
      if (verifyResponse.status === 503) {
        orderMessage.textContent = '';
        paymentDescription.textContent =
          'Payment verification service is currently unavailable. Please try again later.';
        enableShoppingLink();
        paymentReference.textContent = reference;
        return;
      }
      const verifyData = await verifyResponse.json();
      paymentDescription.textContent =
        verifyData.message || "We couldn't confirm your payment status. Please try again later.";
      orderMessage.textContent = '';
      paymentReference.textContent = reference;
      enableShoppingLink();
      return;
    }
    const verifyData = await verifyResponse.json();
    if (verifyData.success === true) {
      paymentDescription.textContent = verifyData.message || 'Payment successful';
      localStorage.removeItem('cart');
      paymentReference.textContent =
        verifyData.reference || 'Unable to return reference number. Please contact support';
      orderMessage.textContent =
        "Your payment has been confirmed and your order has been received. We'll begin preparing your order shortly.";
      enableShoppingLink();
    } else {
      orderMessage.textContent = '';
      paymentDescription.textContent =
        verifyData.message || "We couldn't confirm your payment. Please check again later.";
      paymentReference.textContent = reference;
      enableShoppingLink();
      return;
    }
  } catch (error) {
    console.error('VERIFY PAYMENT ERROR:', error);
    orderMessage.textContent = '';
    paymentDescription.textContent =
      "We couldn't verify your payment right now. Please try again later";
    paymentReference.textContent = reference;
    enableShoppingLink();
  }
}
verifyPayment();
