# Neateates

Responsive product website built with HTML, CSS and JavaScript.

## Run locally

Open `index.html` in a modern browser, or serve the directory with a static web server. No build step is required.

## Deployment

Upload the contents of this directory to GitHub Pages or Vercel. Keep the `assets` directory alongside `index.html`.

## Source files

- `index.html` — page structure and content
- `style.css` — layout, palette and responsive styles
- `motion.js` — shared animation scheduler
- `script.js` — navigation and scroll transitions
- `glass.js` — optical glass rendering

Brand accents: `#e85858` and `#eb9f70`.

Product animation: 192 local WebP frames, derived from seconds 2–10 of the supplied 640 × 360 video. The bottle silhouette is isolated with a tracked alpha matte and mild sharpening; the original video background is not displayed. A separate transparent SVG outline provides the optical frame. The product remains a pre-rendered animation rather than a live 3D model. Some source blur, slight edge inaccuracies, and reflections already baked into the glass may remain. Original footage: Create_bottle_3D_animation_cead0dec.mp4 (user supplied). Ensure permission for commercial use of the footage. Native scrolling controls playback in both directions.

## Combined details

The former Our Story and Details sections are now a single static section. The three story chapters and product details are visible together, with no pinned scroll, rotating bottle, or reveal animations. The old `#story` anchor remains valid.

## Store and Razorpay checkout

The Shop section follows Details. It uses a reusable Razorpay-hosted Webstore or Payment Page rather than collecting card data locally. No secret key or backend is required for this route.

1. Sign in at https://dashboard.razorpay.com/ and activate the merchant account as required.
2. Under Payment Pages, create a Razorpay Webstore. Add Neateates, the actual price in INR, product image, stock, shipping charges and delivery details. Configure applicable taxes and publish the store. Use a reusable store/page, not a single-use customer payment link.
3. Open `shop.js`. Set `checkoutUrl` to the published HTTPS Razorpay store URL. Optionally set `priceInRupees` to the real INR price (keep it synchronized with the store). Until configured, Buy now remains unavailable.
4. Deploy the updated files. Test the entire checkout in Razorpay Test Mode first; publish a live store for real payments when ready.
5. Verify captured payment and order details in Razorpay before dispatching. Manage shipping, refunds, inventory and customer policies in the hosted store/merchant workflow.

The website does not independently process payments, maintain a cart or mark orders as paid. Quantity selection and payment happen on the hosted checkout. No merchant URL or price was supplied at build time.

Product reveal: original MP4 RGB recovered, alpha masks retained, 2x resampling and controlled sharpening. Macro-to-wide zoom and optical frame reveal follow scroll. Native source remains 640x360.

Shop layout: editorial two-column presentation, responsive single-column mobile layout, and unchanged hosted checkout configuration.
