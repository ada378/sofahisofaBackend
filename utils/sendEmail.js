import nodemailer from 'nodemailer';

const SOURCE_LABELS = {
  popup: 'Popup Form',
  'contact-form': 'Contact Us Form',
  checkout: 'Checkout',
  other: 'Other',
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Create a reusable nodemailer transporter from environment variables.
 */
const createTransporter = () => {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
};

/**
 * Send an email notification when a new lead is submitted via popup or contact form.
 */
export const sendLeadNotificationEmail = async (lead) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('Email skipped: EMAIL_USER or EMAIL_PASS is not configured in .env');
    return { skipped: true };
  }

  const recipient = process.env.LEAD_NOTIFY_EMAIL?.trim() || 'gautam76@mail.ru';
  const sourceLabel = SOURCE_LABELS[lead.source] || lead.source || 'Website Form';
  const submittedAt = new Date(lead.createdAt || Date.now()).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const name = escapeHtml(lead.name);
  const phone = escapeHtml(lead.phone);
  const requirement = escapeHtml(lead.requirement || 'Not specified');
  const safeSource = escapeHtml(sourceLabel);

  const subject = `New Lead (${sourceLabel}): ${lead.name} - ${lead.phone}`;

  const text = [
    `New Lead Received - Sofa Hi Sofa`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Source: ${sourceLabel}`,
    `Requirement: ${lead.requirement || 'Not specified'}`,
    `Submitted At: ${submittedAt}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #1f2937; color: #ffffff; padding: 16px 20px;">
        <h2 style="margin: 0; font-size: 18px;">New Lead Received - Sofa Hi Sofa</h2>
      </div>
      <div style="padding: 20px; background-color: #ffffff; color: #111827;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 140px; color: #4b5563;">Name:</td>
            <td style="padding: 8px 0;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Phone:</td>
            <td style="padding: 8px 0;"><a href="tel:${phone}" style="color: #2563eb; text-decoration: none;">${phone}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Source:</td>
            <td style="padding: 8px 0;">${safeSource}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Requirement:</td>
            <td style="padding: 8px 0;">${requirement}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Submitted At:</td>
            <td style="padding: 8px 0;">${escapeHtml(submittedAt)}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Sofa Hi Sofa Leads" <${process.env.EMAIL_USER.trim()}>`,
    to: recipient,
    subject,
    text,
    html,
  });

  return { sent: true, to: recipient };
};
