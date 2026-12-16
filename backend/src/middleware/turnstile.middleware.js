const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verifies a Cloudflare Turnstile token from the request body.
 * Expects `turnstileToken` (or `cf-turnstile-response`) in `req.body`.
 */
export async function verifyTurnstile(req, res, next) {
  const secretKey = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;

  if (!secretKey) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(500).json({
        success: false,
        message: 'Turnstile verification is not configured on the server.',
      });
    }
    console.warn('[Turnstile] CLOUDFLARE_TURNSTILE_SECRET_KEY not set; skipping verification in non-production.');
    return next();
  }

  const token = req.body?.turnstileToken || req.body?.['cf-turnstile-response'];
  if (!token || typeof token !== 'string' || !token.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Please complete the Turnstile verification.',
    });
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token.trim());

    const clientIp =
      req.header('cf-connecting-ip') ||
      req.header('x-forwarded-for')?.split(',')[0].trim() ||
      req.ip;
    if (clientIp) {
      formData.append('remoteip', clientIp);
    }

    const verifyRes = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    if (!verifyRes.ok) {
      return res.status(502).json({
        success: false,
        message: 'Unable to reach Turnstile verification service.',
      });
    }

    const data = await verifyRes.json();
    if (!data?.success) {
      return res.status(403).json({
        success: false,
        message: 'Turnstile verification failed. Please try again.',
      });
    }

    return next();
  } catch (error) {
    console.error('[Turnstile] Verification error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Turnstile verification error. Please try again.',
    });
  }
}
