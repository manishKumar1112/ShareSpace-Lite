import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    // For development: if no SMTP credentials are provided, just log to console
    if (!process.env.SMTP_HOST) {
        console.log('\n========================================================');
        console.log('EMAIL INTERCEPTED (Development Mode)');
        console.log(`To: ${options.email}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Message:\n${options.message}`);
        console.log('========================================================\n');
        return;
    }

    // Create transporter if credentials exist
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
        },
    });

    const message = {
        from: `${process.env.FROM_NAME || 'ShareSpace'} <${process.env.FROM_EMAIL || 'noreply@sharespace.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    const info = await transporter.sendMail(message);

    console.log('Message sent: %s', info.messageId);
};

export default sendEmail;
