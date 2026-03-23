import { useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import spotifyApi from "../lib/spotify";

export default function useSpotify() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (session) {
      // Bắt buộc người dùng đăng nhập lại nếu Token hết hạn và không thể refresh
      if (session.user?.error === "RefreshAccessTokenError") {
        signIn("spotify");
      }

      // Cập nhật Access Token cho thư viện spotifyApi
      if (session.user?.accessToken) {
        spotifyApi.setAccessToken(session.user.accessToken);
      }
    }
  }, [session]);

  return spotifyApi;
}
