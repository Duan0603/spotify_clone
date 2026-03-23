"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSession, signOut, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import SpotifyWebApi from "spotify-web-api-node";
import Sidebar from "./components/Sidebar";
import Player from "./components/Player";
import Song from "./components/Song";

/**
 * KHỞI TẠO SPOTIFY API
 */
const spotifyApi = new SpotifyWebApi({
  clientId: process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID,
});

/**
 * HELPER: Chuyển đổi mili-giây sang MM:SS
 */
const millisToMinutesAndSeconds = (millis: number) => {
  const minutes = Math.floor(millis / 60000);
  const seconds = Math.floor((millis % 60000) / 1000);
  return minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
};

/**
 * COMPONENT CHÍNH: Home
 */
export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<any[]>([]);
  const [refreshSignal, setRefreshSignal] = useState(0); // Tín hiệu làm mới Player

  // Tự động chuyển hướng về dashboard nếu chưa đăng nhập
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.accessToken) {
      spotifyApi.setAccessToken(session.user.accessToken);
    }
  }, [session]);

  useEffect(() => {
    if (spotifyApi.getAccessToken()) {
      spotifyApi
        .getMySavedTracks({ limit: 50 })
        .then((data) => {
          setTracks(data.body.items);
        })
        .catch((err) => console.log("Lỗi khi lấy nhạc:", err));
    }
  }, [session]);

  // Hiển thị màn hình chờ trong lúc kiểm tra trạng thái hoặc đang chuyển hướng
  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="bg-black h-screen flex items-center justify-center text-white font-bold">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="bg-black h-screen overflow-hidden font-sans">
      <main className="flex">
        <Sidebar />

        <div className="flex-grow text-white h-screen overflow-y-scroll scrollbar-hide pb-36">
          <header className="absolute top-5 right-8">
            <div className="flex items-center bg-black space-x-3 opacity-90 hover:opacity-100 cursor-pointer rounded-full p-1 pr-2 border border-gray-800 transition-opacity">
              <div className="w-8 h-8 rounded-full bg-gray-600 border border-gray-700"></div>
              <h2 className="text-sm font-bold text-white">
                {session?.user?.name || "Người dùng"}
              </h2>
            </div>
          </header>

          <section className="flex items-end space-x-7 bg-gradient-to-b to-black from-red-600 h-80 text-white p-8">
            {tracks.length > 0 ? (
              <img
                src={tracks[0].track.album.images[0]?.url}
                className="h-44 w-44 shadow-2xl rounded"
                alt=""
              />
            ) : (
              <div className="h-44 w-44 bg-gray-800 shadow-2xl rounded animate-pulse"></div>
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">
                Playlist
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold mt-3">
                Nhạc Yêu Thích
              </h1>
            </div>
          </section>

          <div className="px-8 flex flex-col space-y-1 pb-28 text-white">
            {tracks.map((trackItem, index) => (
              <Song
                key={trackItem.track.id}
                order={index + 1}
                title={trackItem.track.name}
                artist={trackItem.track.artists[0].name}
                album={trackItem.track.album.name}
                duration={millisToMinutesAndSeconds(
                  trackItem.track.duration_ms,
                )}
                imgUrl={trackItem.track.album.images[0]?.url}
                trackUri={trackItem.track.uri}
                index={index}
                tracks={tracks}
                spotifyApi={spotifyApi}
                onPlay={() => setRefreshSignal((prev) => prev + 1)} // Kích hoạt tín hiệu làm mới
              />
            ))}
          </div>
        </div>
      </main>

      <div className="sticky bottom-0 z-50">
        <Player spotifyApi={spotifyApi} refreshSignal={refreshSignal} />
      </div>
    </div>
  );
}
