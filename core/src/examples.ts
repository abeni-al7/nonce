// Example policies and pages with made-up names. Each is a real failure shape.

export interface Example {
  id: string
  title: string
  story: string
  policy: string
  resources: string
}

export const EXAMPLES: Example[] = [
  {
    id: 'shop',
    title: 'A shop with an allow-list',
    story: "A host allow-list that names cdn.jsdelivr.net and keeps 'unsafe-inline' for the analytics snippet.",
    policy: `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.shop.example`,
    resources: `page https://shop.example/
script /assets/app.js
script https://cdn.jsdelivr.net/npm/alpinejs@3/dist/cdn.min.js
script https://www.googletagmanager.com/gtag/js?id=G-XXXX
script inline  # gtag config snippet
handler onclick  # the "Add to cart" buttons
style https://fonts.googleapis.com/css2?family=Inter
style inline
font https://fonts.gstatic.com/s/inter/v13/inter.woff2
img https://images.shop.example/p/123.jpg
img data:image/png;base64,iVBOR
connect https://api.shop.example/cart
connect https://www.google-analytics.com/g/collect  # gtag beacon
frame https://www.youtube.com/embed/abc  # product video`,
  },
  {
    id: 'strict',
    title: 'A strict nonce policy',
    story: "Nonces with 'strict-dynamic', object-src and base-uri closed. One inline handler is left over.",
    policy: `Content-Security-Policy: script-src 'nonce-3q2Nh7rB9sLwX0vKcT4pZg' 'strict-dynamic' https: 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; report-to csp`,
    resources: `page https://app.example/
script /static/main.js nonce=3q2Nh7rB9sLwX0vKcT4pZg
script inline nonce=3q2Nh7rB9sLwX0vKcT4pZg  # bootstrap data
script dynamic https://js.stripe.com/v3/  # loaded by main.js
handler onsubmit  # legacy search form
img https://app.example/logo.svg`,
  },
  {
    id: 'rollout',
    title: 'A report-only rollout',
    story: 'The live policy is loose; a stricter report-only policy is being tried, but it reports nowhere and has a typo.',
    policy: `Content-Security-Policy: default-src * 'unsafe-inline' 'unsafe-eval' data: blob:
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' self https://cdn.example.net; img-src 'self' data:; conect-src 'self'; frame-ancestors 'none'`,
    resources: `page https://portal.example/
script /js/vendor.js
script https://cdn.example.net/widgets/chat.js
script inline  # settings blob
eval  # a template library compiles templates at runtime
img data:image/svg+xml,
connect https://events.example.org/ingest
worker blob:https://portal.example/7c1e`,
  },
  {
    id: 'meta',
    title: 'A policy in a meta tag',
    story: 'A static site sets its policy in <meta>, where frame-ancestors and report-uri do nothing.',
    policy: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://ajax.googleapis.com; object-src 'none'; frame-ancestors 'none'; report-uri /csp">`,
    resources: `page https://docs.example/
script https://ajax.googleapis.com/ajax/libs/angularjs/1.5.8/angular.min.js
script /js/search.js
style /css/site.css
img /img/logo.png`,
  },
]
