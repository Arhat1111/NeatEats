(() => {
    'use strict';

    // Published Razorpay Webstore or reusable Payment Page URL.
    const checkoutUrl = '';
    // Set the display price in INR to match the hosted store, or leave null.
    const priceInRupees = null;

    const button = document.querySelector('#shop-buy');
    const price = document.querySelector('#shop-price');
    const status = document.querySelector('#shop-status');
    let destination;

    try {
        const url = new URL(checkoutUrl);
        if (url.protocol === 'https:' && !url.username && !url.password &&
            (url.hostname === 'razorpay.com' || url.hostname.endsWith('.razorpay.com') ||
             url.hostname === 'rzp.io' || url.hostname === 'rzp.in')) {
            destination = url.href;
        }
    } catch (_) {
        // Checkout stays unavailable until a valid store URL is configured.
    }

    if (typeof priceInRupees === 'number' && Number.isFinite(priceInRupees) && priceInRupees > 0) {
        price.textContent = new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR'
        }).format(priceInRupees);
    }

    if (destination) {
        button.href = destination;
        button.removeAttribute('aria-disabled');
        button.removeAttribute('tabindex');
        status.textContent = 'Choose quantity, delivery details and payment at checkout.';
    }
})();
