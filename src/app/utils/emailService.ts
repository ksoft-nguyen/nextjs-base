// utils/emailService.ts
import nodemailer from "nodemailer";

export async function sendResetPasswordEmail(email: string, name: string, resetUrl: string) {
  const transporter = nodemailer.createTransport({
    service: "Gmail", // hoặc Mailgun/SMTP riêng
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Your App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Yêu cầu đặt lại mật khẩu",
    html: `
      <p>Xin chào ${name},</p>
      <p>Bạn đã yêu cầu đặt lại mật khẩu. Nhấn vào liên kết dưới đây để thực hiện:</p>
      <a href="${resetUrl}">Đặt lại mật khẩu</a>
      <p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
      <p>Liên kết sẽ hết hạn trong 30 phút.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
}
