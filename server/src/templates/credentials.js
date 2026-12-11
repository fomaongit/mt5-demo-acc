import { config } from '../config.js';

/**
 * The credentials email. Mirrors the site's "Dark Glass + Green" palette.
 *
 * Two deliberate differences from the web app:
 *   1. Mail clients cannot load Terminus, so the body uses a real sans-serif
 *      stack instead of degrading to a generic monospace. Monospace is kept
 *      only on the three credential values, where a fixed width actually helps
 *      someone read digits back.
 *   2. Spacing is tuned for a phone. The outer gutter is 14px and the card is
 *      20px, so the copy runs close to the full screen width rather than down a
 *      narrow column.
 *
 * Everything is inline and table-based so Gmail, Outlook and Apple Mail agree.
 */
const brand = {
  colors: {
    bg: '#070A06', // page
    card: '#0F140E', // panel
    border: '#252E20',
    accent: '#7FE02B', // lifted for legibility on dark
    pill: '#16200F',
    heading: '#FFFFFF',
    body: '#D9E0D3', // brighter than the app's muted grey
    label: '#AAB4A2',
    value: '#FFFFFF',
  },
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  mono: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Roboto Mono', monospace",
  radius: '14px',
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

// One credential row. The first two carry a hairline under them so the block
// reads as a table without boxing each value.
function field(label, value, divide) {
  const c = brand.colors;
  const rule = divide ? `border-bottom:1px solid ${c.border};` : '';
  return `
          <tr>
            <td style="${rule}padding:14px 0;color:${c.label};font-size:14px;">${escapeHtml(label)}</td>
            <td style="${rule}padding:14px 0;text-align:right;font-family:${brand.mono};font-size:17px;font-weight:700;color:${c.value};white-space:nowrap;">${escapeHtml(value)}</td>
          </tr>`;
}

export function renderCredentialsEmail({ name, account, tier }) {
  const c = brand.colors;
  const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi,';

  // The trade feed lives on the site at /trades/<login>. CLIENT_URL is the
  // public origin, so it must be set to the deployed URL for this link to work
  // outside local development.
  const base = String(config.clientUrl || '').replace(/\/+$/, '');
  const tradesUrl = base ? `${base}/trades/${account.login}` : null;

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
  </head>
  <body style="margin:0;padding:0;background:${c.bg};-webkit-text-size-adjust:100%;">
    <div style="max-width:560px;margin:0 auto;padding:24px 14px;font-family:${brand.sans};color:${c.heading};">
      <div style="background:${c.card};border:1px solid ${c.border};border-radius:${brand.radius};padding:26px 20px;">

        <div style="width:46px;height:3px;background:${c.accent};border-radius:999px;margin-bottom:24px;"></div>

        <h1 style="margin:0 0 10px;font-size:22px;line-height:1.3;color:${c.heading};font-weight:700;">Your demo account is ready</h1>
        <p style="margin:0 0 26px;color:${c.body};font-size:15px;line-height:1.6;">
          ${greeting} your ${escapeHtml(tier.toLocaleString())} practice account has been created.
        </p>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border-top:1px solid ${c.border};border-bottom:1px solid ${c.border};margin-bottom:26px;">
          ${field('Login', account.login, true)}
          ${field('Password', account.password, true)}
          ${field('Server', account.server, false)}
        </table>

        <p style="margin:0;color:${c.body};font-size:15px;line-height:1.6;">
          Open MetaTrader 5 and log in with the details above.
        </p>

        ${
          tradesUrl
            ? `<div style="margin-top:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:${c.accent};text-transform:uppercase;letter-spacing:.08em;">Trade feed</p>
          <p style="margin:0 0 16px;color:${c.body};font-size:15px;line-height:1.6;">
            Every trade you place on this account shows up on the site as you make it.
          </p>
          <a href="${tradesUrl}" style="display:inline-block;padding:12px 20px;border-radius:999px;border:1px solid ${c.accent};background:${c.pill};color:${c.accent};font-size:14px;font-weight:700;text-decoration:none;">Watch the trade feed</a>
        </div>`
            : ''
        }
      </div>

      <p style="text-align:center;color:${c.label};font-size:12px;margin:22px 0 0;">
        ${escapeHtml(config.appName)}
      </p>
    </div>
  </body>
</html>`;
}
