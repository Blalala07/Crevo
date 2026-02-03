import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
    console.error("Missing RESEND_API_KEY. Email sending will not work.");
}

export const resend = new Resend(resendApiKey);

// Helper to send welcome email
export async function sendWelcomeEmail(email: string, firstName: string) {
    if (!resendApiKey) return;

    try {
        await resend.emails.send({
            from: 'Crevo <onboarding@resend.dev>', // Should be verified domain in prod
            to: email,
            subject: 'Welcome to Crevo',
            html: `
              <h1>Welcome to Crevo, ${firstName}!</h1>
              <p>We are excited to help you grow and earn.</p>
              <p>Get started by creating your first product in the dashboard.</p>
            `,
        });
        console.log(`Welcome email sent to ${email}`);
    } catch (e) {
        console.error("Failed to send email", e);
    }
}
