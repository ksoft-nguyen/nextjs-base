import { decryptToken } from "@/app/utils/token";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  const { token, newPassword } = await req.json();

  const payload = decryptToken(token);
  if (!payload || payload.type !== "reset-password") {
    return Response.json({ message: "Token không hợp lệ", success: false }, { status: 400 });
  }

  // Check expire: 15 phút
  const isExpired = Date.now() - payload.timestamp > 15 * 60 * 1000;
  if (isExpired) {
    return Response.json({ message: "Token đã hết hạn", success: false }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  console.log(hashedPassword);
  // await updateUserPassword(payload.userId, hashedPassword); // custom

  return Response.json({ success: true, message: "Cập nhật mật khẩu thành công" });
}
