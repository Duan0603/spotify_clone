"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Dashboard() {
  const { status } = useSession();
  const router = useRouter();

  // Nếu người dùng đã đăng nhập, tự động quay về trang chủ để nghe nhạc
  useEffect(() => {
    if (status === "authenticated") {
      router.push("/");
    }
  }, [status, router]);

  // Hiển thị màn hình chờ trong lúc check session
  if (status === "loading" || status === "authenticated") {
    return (
      <div className="bg-black h-screen flex items-center justify-center text-white font-bold">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="bg-black h-screen flex flex-col text-white font-sans relative overflow-hidden">
      {/* Header chứa nút đăng nhập ở góc phải */}
      <header className="flex justify-between items-center p-6 md:px-12 w-full absolute top-0 z-50">
        <div className="flex items-center space-x-2">
          <svg
            viewBox="0 0 167.5 167.5"
            className="w-10 h-10 text-[#18D860] fill-current"
          >
            <path d="M83.7 0C37.5 0 0 37.5 0 83.7c0 46.3 37.5 83.7 83.7 83.7 46.3 0 83.7-37.5 83.7-83.7C167.5 37.5 130 0 83.7 0zm38.4 120.7c-1.5 2.5-4.8 3.3-7.3 1.8-19.1-11.7-43.2-14.3-71.5-7.8-2.9.7-5.8-1.2-6.4-4-.7-2.9 1.2-5.8 4-6.4 31-7.1 57.7-4.1 79.3 9.2 2.6 1.5 3.4 4.7 1.9 7.2zM132.5 98c-1.9 3-5.9 4-8.9 2.1-21.9-13.5-55.3-17.4-81.2-9.5-3.4 1-7-1-8-4.4-1-3.4 1-7 4.4-8 29.8-9.1 66.7-4.7 91.6 10.6 3 1.9 4 5.9 2.1 9.2zm1.1-23.7c-26.3-15.6-70-17.1-95.4-9.4-4 1.2-8.3-1.1-9.5-5.1-1.2-4 1.1-8.3 5.1-9.5 29.3-8.9 77.6-7.1 108.3 11.1 3.6 2.2 4.8 6.8 2.6 10.4-2.2 3.5-6.8 4.7-10.4 2.5z" />
          </svg>
          <span className="text-2xl font-bold tracking-tight">Spotify</span>
        </div>
        <button
          onClick={() => signIn("spotify")}
          className="bg-white cursor-pointer text-black font-bold py-3 px-8 rounded-full hover:scale-105 transition-transform"
        >
          Đăng nhập
        </button>
      </header>

      {/* Nội dung chính của trang giới thiệu */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-5 relative z-10">
        <div className="absolute w-[600px] h-[600px] bg-[#18D860] opacity-20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tighter">
          Âm nhạc cho mọi người.
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl">
          Hàng triệu bài hát. Không cần thẻ tín dụng. Hãy đăng nhập ngay để tận
          hưởng không gian âm nhạc tuyệt vời nhất.
        </p>
        <button
          onClick={() => signIn("spotify")}
          className="bg-[#18D860] cursor-pointer text-black font-bold py-4 px-12 rounded-full hover:bg-[#1ed760] hover:scale-105 active:scale-95 transition-all uppercase tracking-widest shadow-lg"
        >
          Bắt đầu trải nghiệm
        </button>
      </main>
    </div>
  );
}
