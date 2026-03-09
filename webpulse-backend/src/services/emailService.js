const { Resend } = require('resend');

// Requires RESEND_API_KEY in .env
const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy_key');

// Use a verified domain or Resend's onboarding domain for testing
const FROM_EMAIL = process.env.FROM_EMAIL || 'onboarding@resend.dev';

const emailService = {
    /**
     * Sends a welcome email to a new user.
     * @param {string} toEmail 
     * @param {string} name 
     */
    async sendWelcomeEmail(toEmail, name) {
        if (!process.env.RESEND_API_KEY) {
            console.log(`[Email Service (Mock)] Welcome email sent to ${toEmail}`);
            return true;
        }

        try {
            const data = await resend.emails.send({
                from: `WebPulse AI <${FROM_EMAIL}>`,
                to: [toEmail],
                subject: 'Welcome to WebPulse Premium 👋',
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                        <h2 style="color: #111827;">Welcome to WebPulse, ${name || 'there'}!</h2>
                        <p style="color: #4b5563; line-height: 1.6;">
                            Thanks for joining the top-tier SEO and Web Performance auditing platform. 
                            You can now add your websites to your dashboard to get automated 24/7 scanning, 
                            powered by real headless browsers and Llama 3 AI patches.
                        </p>
                        <hr style="border-top: 1px solid #e5e7eb; margin: 20px 0;" />
                        <p style="color: #6b7280; font-size: 13px;">If you have any questions, reply to this email.</p>
                    </div>
                `
            });
            console.log(`[Email Service] Welcome email sent to ${toEmail} | ID: ${data.id}`);
            return data;
        } catch (error) {
            console.error('[Email Service] Failed to send welcome email:', error);
            return null;
        }
    },

    /**
     * Sends an alert when a scan finishes with a terrible score or critical issues.
     * @param {string} toEmail 
     * @param {Object} scanData 
     */
    async sendScanAlertEmail(toEmail, scanData) {
        if (!process.env.RESEND_API_KEY) {
            console.log(`[Email Service (Mock)] Alert email sent to ${toEmail} for ${scanData.url}`);
            return true;
        }

        try {
            const data = await resend.emails.send({
                from: `WebPulse Alerts <${FROM_EMAIL}>`,
                to: [toEmail],
                subject: `🚨 WebPulse Alert: Issues found on ${scanData.url}`,
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #fecaca; border-radius: 8px; background-color: #fef2f2;">
                        <h2 style="color: #b91c1c;">Scan Alert for ${scanData.url}</h2>
                        <p style="color: #7f1d1d; line-height: 1.6;">
                            Your latest automated scan finished with a Health Score of <strong>${scanData.overallScore}/100</strong>.
                        </p>
                        <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #fca5a5;">
                            <h3 style="margin-top: 0; color: #991b1b; font-size: 15px;">Key Metrics:</h3>
                            <ul style="color: #7f1d1d; padding-left: 20px;">
                                <li>Critical Issues: <strong>${scanData.summary.critical || 0}</strong></li>
                                <li>High Issues: <strong>${scanData.summary.high || 0}</strong></li>
                                <li>SEO Score: <strong>${scanData.scores.seo}/100</strong></li>
                                <li>Performance Score: <strong>${scanData.scores.performance}/100</strong></li>
                            </ul>
                        </div>
                        <p style="color: #7f1d1d;">Please log in to your dashboard to view the generated AI exact code patches to fix these issues.</p>
                        <a href="http://localhost:5173/scan/${scanData.id}" style="display: inline-block; padding: 10px 20px; background-color: #ef4444; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">View Full Report</a>
                        <hr style="border-top: 1px solid #fca5a5; margin: 20px 0;" />
                        <p style="color: #991b1b; font-size: 12px;">You are receiving this because 24/7 Monitoring is active on your account.</p>
                    </div>
                `
            });
            console.log(`[Email Service] Alert email sent to ${toEmail} | ID: ${data.id}`);
            return data;
        } catch (error) {
            console.error('[Email Service] Failed to send alert email:', error);
            return null;
        }
    }
};

module.exports = emailService;
