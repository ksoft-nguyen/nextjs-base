// /api/forgot-password/route.ts
 // custom

import { Staff } from "@/app/models";
import { sendResetPasswordEmail } from "@/app/utils/emailService";
import { generateToken } from "@/app/utils/token";

export async function POST(req: Request) {
  const { email } = await req.json();

  const user = {
    id: 1,
    email,
    name: "John Doe",
    userId: '1',
  }; // custom

  if (!user) {
    return Response.json({ message: "Không tìm thấy người dùng", success: false }, { status: 400 });
  }

  const token = generateToken({
    user: user as unknown as Staff,
    type: "reset-password",
    timestamp: Date.now(),
  });

  const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password?token=${token}`;
  await sendResetPasswordEmail(user.email,user.name, resetUrl); // custom email

  return Response.json({ success: true, message: "Đã gửi email đặt lại mật khẩu" });
}
