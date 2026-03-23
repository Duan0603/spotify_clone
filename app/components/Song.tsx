"use client";

import React from "react";

/**
 * COMPONENT: Song (Thành phần bài hát trong danh sách)
 */
export default function Song({
  order,
  title,
  artist,
  album,
  duration,
  imgUrl,
  trackUri,
  index,
  tracks,
  spotifyApi,
  onPlay,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) {
  const playSong = () => {
    if (!spotifyApi.getAccessToken()) return;

    // Lấy toàn bộ danh sách từ vị trí hiện tại trở đi để tự động tạo Queue
    const allUrisAfter = tracks.slice(index).map((item: any) => item.track.uri);

    spotifyApi
      .play({
        uris: allUrisAfter,
      })
      .then(() => {
        if (onPlay) onPlay();
      })
      .catch((err: any) => {
        console.error("Lỗi khi phát bài hát:", err);
      });
  };

  return (
    <div
      onClick={playSong}
      className="grid grid-cols-2 text-gray-500 py-3 px-5 hover:bg-gray-900 rounded-lg cursor-pointer transition-all group select-none"
    >
      <div className="flex items-center space-x-4">
        <p className="w-5 text-right text-sm">{order}</p>
        {imgUrl ? (
          <img
            className="h-10 w-10 rounded shadow-md border border-gray-800"
            src={imgUrl}
            alt={album}
          />
        ) : (
          <div className="h-10 w-10 bg-gray-800 rounded"></div>
        )}
        <div className="min-w-0">
          <p className="w-36 lg:w-64 text-white truncate group-hover:text-white transition-colors font-medium">
            {title}
          </p>
          <p className="w-40 truncate text-xs group-hover:text-gray-300">
            {artist}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between ml-auto md:ml-0">
        <p className="w-40 hidden md:inline truncate text-xs group-hover:text-gray-300">
          {album}
        </p>
        <p className="text-xs tabular-nums group-hover:text-gray-300">
          {duration}
        </p>
      </div>
    </div>
  );
}
