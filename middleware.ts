import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/dashboard", // Đặt Dashboard làm trang mặc định khi người dùng chưa đăng nhập
  },
});

export const config = {
  matcher: ["/"], // Bảo vệ trang chủ (chặn không cho người dùng chưa đăng nhập vào xem nhạc)
};
