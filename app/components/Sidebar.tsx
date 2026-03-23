"use client";
import { Home, Search, Library, PlusSquare, Heart } from "lucide-react";

export default function Sidebar() {
  return (
    <div className="text-gray-400 p-5 text-sm border-r border-gray-900 overflow-y-scroll h-screen scrollbar-hide sm:max-w-[12rem] lg:max-w-[15rem] hidden md:inline-flex pb-36">
      <div className="space-y-4">
        <button className="flex items-center space-x-2 hover:text-white transition-all">
          <Home className="h-5 w-5" />
          <p>Trang chủ</p>
        </button>
        <button className="flex items-center space-x-2 hover:text-white transition-all">
          <Search className="h-5 w-5" />
          <p>Tìm kiếm</p>
        </button>
        <button className="flex items-center space-x-2 hover:text-white transition-all">
          <Library className="h-5 w-5" />
          <p>Thư viện</p>
        </button>

        <hr className="border-t-[0.1px] border-gray-900" />

        <button className="flex items-center space-x-2 hover:text-white transition-all">
          <PlusSquare className="h-5 w-5" />
          <p>Tạo Playlist</p>
        </button>
        <button className="flex items-center space-x-2 hover:text-white transition-all">
          <Heart className="h-5 w-5 text-blue-500" />
          <p>Bài hát đã thích</p>
        </button>

        <hr className="border-t-[0.1px] border-gray-900" />

        {/* Danh sách Playlist mẫu */}
        <p className="cursor-pointer hover:text-white">Chill Hits</p>
        <p className="cursor-pointer hover:text-white">Acoustic Covers</p>
        <p className="cursor-pointer hover:text-white">Lofi Hip Hop</p>
      </div>
    </div>
  );
}
