/* Manisha Overseas — site-only public configuration.
   Do NOT put FASHN_API_KEY or Turnstile secret here.
   Set these only after deploying backend/tryon-worker.js as a secure Cloudflare Worker.
   Until configured, photo selection works locally and AI generation is unavailable. */
window.ManishaTryOnConfig = Object.freeze({
  apiBase: "",
  turnstileSiteKey: ""
});
