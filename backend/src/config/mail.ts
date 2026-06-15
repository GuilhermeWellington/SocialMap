import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: Number(process.env.SMTP_PORT) || 2525,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

export async function sendResetPasswordEmail(email: string, resetLink: string) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@socialmap.app',
    to: email,
    subject: 'Redefinição de senha - SocialMAP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #FF6A00;">Redefinição de Senha</h2>
        <p>Você solicitou a redefinição da sua senha no SocialMAP.</p>
        <p>Clique no link abaixo para criar uma nova senha:</p>
        <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background: #FF6A00; color: white; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          Redefinir Senha
        </a>
        <p style="color: #666; font-size: 12px;">Este link expira em 15 minutos.</p>
        <p style="color: #666; font-size: 12px;">Se você não solicitou esta redefinição, ignore este email.</p>
      </div>
    `,
  });
}
