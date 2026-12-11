import { config } from '../config.js';
import { renderCredentialsEmail } from '../templates/credentials.js';

/**
 * Sends the demo credentials to the trader.
 * Swappable provider — one env var decides the transport, the HTML stays ours.
 *   1. EMAIL_PROVIDER=resend   -> Resend API (one key, no domain needed in test mode)
 *   2. EMAIL_PROVIDER=emailjs  -> EmailJS REST (no backend templates, dashboard message)
 *   3. anything else           -> console (dev mode, prints the credentials)
 *
 * Note: Formspree is not used here on purpose — it forwards submissions to the
 * form *owner*, not to the person who filled the form. Use it (if you want) to
 * notify yourself, not to deliver credentials to the client.
 */
export async function sendCredentialsEmail({ to, name, account, tier }) {
  const subject = `${config.appName}: your ${tier.toLocaleString()} demo account`;
  const html = renderCredentialsEmail({ name, account, tier });

  if (config.email.provider === 'resend' && config.email.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.email.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${config.appName} <${config.email.from}>`,
        to: [to],
        subject,
        html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
    return { provider: 'resend' };
  }

  if (config.email.provider === 'emailjs' && config.email.emailjs.serviceId) {
    const { serviceId, templateId, publicKey, privateKey } = config.email.emailjs;
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey || undefined,
        template_params: {
          to_email: to,
          to_name: name,
          subject,
          app_name: config.appName,
          // The same branded HTML the other providers use. Put {{{html}}} in the
          // EmailJS template body and the design lives in our code, not theirs.
          html,
          login: account.login,
          password: account.password,
          server: account.server,
          tier,
        },
      }),
    });
    if (!res.ok) throw new Error(`EmailJS ${res.status}: ${await res.text()}`);
    return { provider: 'emailjs' };
  }

  console.log('[email:dev] ───────────────────────────────────');
  console.log(`[email:dev] to    : ${to} (${name})`);
  console.log(`[email:dev] login : ${account.login}`);
  console.log(`[email:dev] pass  : ${account.password}`);
  console.log(`[email:dev] server: ${account.server}`);
  console.log('[email:dev] set EMAIL_PROVIDER=resend|emailjs to actually send');
  console.log('[email:dev] ───────────────────────────────────');
  return { provider: 'console' };
}
