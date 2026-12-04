import { Resend } from 'resend';

const FROM = process.env.RESEND_FROM ?? 'Aureum <readings@aureum.app>';

function client() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function wrap(title: string, body: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;background:#0A0A0A;color:#F5F5F5;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
      <p style="color:#D4AF37;letter-spacing:3px;text-transform:uppercase;font-family:Helvetica,Arial,sans-serif;font-size:11px;">Aureum</p>
      <h1 style="font-weight:normal;font-size:28px;color:#F8F5F0;">${title}</h1>
      <div style="height:1px;background:#D4AF37;opacity:.4;margin:20px 0;"></div>
      <div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#A0A0A0;">${body}</div>
      <p style="margin-top:36px;font-size:12px;color:#6E6E6E;font-family:Helvetica,Arial,sans-serif;">Private Psychic Readings · For entertainment and guidance only.</p>
    </div>
  </body>
</html>`;
}

export async function sendMail(to: string, subject: string, title: string, htmlBody: string) {
  const resend = client();
  if (!resend) {
    console.log('[mail:skip]', to, subject);
    return;
  }
  await resend.emails.send({
    from: FROM,
    to,
    subject,
    html: wrap(title, htmlBody),
  });
}

export async function sendNewOrderEmail(opts: {
  advisorEmail: string;
  clientName: string;
  serviceName: string;
  question: string;
}) {
  await sendMail(
    opts.advisorEmail,
    `New ${opts.serviceName} from ${opts.clientName}`,
    'A reading has arrived',
    `<p><strong style="color:#F5F5F5;">${opts.clientName}</strong> purchased a ${opts.serviceName}.</p>
     <p>It must be delivered within three hours.</p>
     <p style="color:#F8F5F0;">${opts.question.replace(/</g, '')}</p>`,
  );
}

export async function sendCompletedEmail(opts: {
  clientEmail: string;
  serviceName: string;
  deliveryText: string;
}) {
  await sendMail(
    opts.clientEmail,
    `Your ${opts.serviceName} is ready`,
    'Your reading is complete',
    `<p>Your ${opts.serviceName} has been delivered to your Aureum thread.</p>
     <p style="color:#F8F5F0;white-space:pre-wrap;">${opts.deliveryText.replace(/</g, '')}</p>`,
  );
}

export async function sendLiveRequestEmail(opts: { advisorEmail: string; clientName: string }) {
  await sendMail(
    opts.advisorEmail,
    `${opts.clientName} requested live minutes`,
    'Live chat requested',
    `<p><strong style="color:#F5F5F5;">${opts.clientName}</strong> is waiting to open a live session.</p>`,
  );
}
