"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  Heart,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  LogOut,
} from "lucide-react";

export default function Player({
  spotifyApi,
  refreshSignal,
}: {
  spotifyApi: any;
  refreshSignal: number;
}) {
  const { data: session } = useSession();

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const [songInfo, setSongInfo] = useState<any>(null);

  // Trạng thái phát nhạc nâng cao
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"off" | "track" | "context">(
    "off",
  );

  // Trạng thái cho thanh tua nhạc (Seek Bar)
  const [progressMs, setProgressMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const seekTimerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Chuyển đổi mili-giây sang định dạng Phút:Giây (MM:SS)
   */
  const formatTime = (millis: number) => {
    if (!millis || millis < 0) return "0:00";
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  /**
   * Hàm lấy trạng thái phát nhạc hiện tại từ máy chủ Spotify
   */
  const fetchPlaybackState = useCallback(async () => {
    if (!spotifyApi.getAccessToken()) return;

    try {
      const playbackState = await spotifyApi.getMyCurrentPlaybackState();

      if (playbackState.body && playbackState.body.item) {
        const item = playbackState.body.item as any;

        // Cập nhật thông tin bài hát nếu ID bài hát hoặc trạng thái phát thay đổi
        if (item.id !== currentTrackId) {
          setCurrentTrackId(item.id);
          const trackInfo = await spotifyApi.getTrack(item.id);
          setSongInfo(trackInfo.body);
          setDurationMs(item.duration_ms);
        }

        setIsPlaying(playbackState.body.is_playing);
        setProgressMs(playbackState.body.progress_ms || 0);
        setIsShuffled(playbackState.body.shuffle_state);
        setRepeatMode(playbackState.body.repeat_state as any);
      }
    } catch (err) {
      console.error("Lỗi đồng bộ hóa trạng thái:", err);
    }
  }, [currentTrackId, spotifyApi]);

  /**
   * --- CÁC HÀM ĐIỀU KHIỂN ---
   */

  const handlePlayPause = async () => {
    try {
      if (isPlaying) {
        await spotifyApi.pause();
        setIsPlaying(false);
      } else {
        await spotifyApi.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.error("Lỗi Play/Pause:", err);
    }
  };

  const handleShuffle = async () => {
    try {
      await spotifyApi.setShuffle(!isShuffled);
      setIsShuffled(!isShuffled);
    } catch (err) {
      console.error("Lỗi Shuffle:", err);
    }
  };

  const handleRepeat = async () => {
    const modes: ("off" | "track" | "context")[] = ["off", "context", "track"];
    const nextMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
    try {
      await spotifyApi.setRepeat(nextMode);
      setRepeatMode(nextMode);
    } catch (err) {
      console.error("Lỗi Repeat:", err);
    }
  };

  const handleSkipNext = async () => {
    try {
      await spotifyApi.skipToNext();
      setIsPlaying(true);
      // Đợi 1 giây để server cập nhật dữ liệu hàng chờ rồi mới fetch lại
      setTimeout(fetchPlaybackState, 1000);
    } catch (err) {
      console.error("Lỗi Next:", err);
    }
  };

  const handleSkipPrevious = async () => {
    try {
      await spotifyApi.skipToPrevious();
      setIsPlaying(true);
      setTimeout(fetchPlaybackState, 1000);
    } catch (err) {
      console.error("Lỗi Previous:", err);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPosition = Number(e.target.value);
    setProgressMs(newPosition);
    spotifyApi.seek(newPosition).catch(() => {});
  };

  /**
   * --- CÁC HIỆU ỨNG ĐỒNG BỘ ---
   */

  // Lắng nghe tín hiệu làm mới từ danh sách bài hát
  useEffect(() => {
    if (refreshSignal > 0) {
      // Đợi 500ms để server Spotify cập nhật xong rồi mới fetch
      const timeout = setTimeout(() => fetchPlaybackState(), 500);
      return () => clearTimeout(timeout);
    }
  }, [refreshSignal, fetchPlaybackState]);

  // 1. Polling: Đồng bộ với server mỗi 5 giây để cập nhật trạng thái thiết bị khác
  useEffect(() => {
    if (spotifyApi.getAccessToken()) {
      fetchPlaybackState();
      const interval = setInterval(fetchPlaybackState, 5000);
      return () => clearInterval(interval);
    }
  }, [fetchPlaybackState, spotifyApi]);

  // 2. Local Timer: Giúp thanh tua chạy mượt mà theo từng giây mà không bị giật
  useEffect(() => {
    if (isPlaying) {
      seekTimerRef.current = setInterval(() => {
        setProgressMs((prev) =>
          prev + 1000 > durationMs ? prev : prev + 1000,
        );
      }, 1000);
    } else {
      if (seekTimerRef.current) clearInterval(seekTimerRef.current);
    }
    return () => {
      if (seekTimerRef.current) clearInterval(seekTimerRef.current);
    };
  }, [isPlaying, durationMs]);

  // 3. Âm lượng (Sử dụng Debounce 500ms để tối ưu số lần gọi API)
  useEffect(() => {
    if (volume >= 0 && volume <= 100 && spotifyApi.getAccessToken()) {
      const timer = setTimeout(() => {
        spotifyApi.setVolume(volume).catch(() => {});
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [volume, spotifyApi]);

  return (
    <div className="h-24 bg-gradient-to-b from-black to-gray-900 text-white grid grid-cols-3 text-xs md:text-base px-2 md:px-8 border-t border-gray-900 select-none">
      {/* Khối bên trái: Ảnh bìa & Thông tin bài hát hiện tại */}
      <div className="flex items-center space-x-4">
        {songInfo?.album?.images?.[0]?.url ? (
          <img
            className="hidden md:inline h-12 w-12 rounded shadow-lg border border-gray-800"
            src={songInfo?.album?.images?.[0]?.url}
            alt={songInfo?.name}
          />
        ) : (
          <div className="h-12 w-12 bg-gray-800 rounded animate-pulse" />
        )}
        <div className="min-w-0">
          <h3 className="font-bold text-sm truncate w-32 lg:w-64 text-white">
            {songInfo?.name || "Đang đồng bộ..."}
          </h3>
          <p className="text-xs text-gray-400 truncate hover:text-white cursor-pointer transition-colors">
            {songInfo?.artists?.[0]?.name || "Vui lòng mở Spotify gốc"}
          </p>
        </div>
        <Heart className="h-5 w-5 text-gray-400 hover:text-green-500 cursor-pointer hidden sm:inline transition-colors" />
      </div>

      {/* Khối trung tâm: Bộ điều khiển phát nhạc & Thanh tua nhạc */}
      <div className="flex flex-col items-center justify-center space-y-2 w-full max-w-[500px] mx-auto px-4">
        {/* Các nút điều khiển */}
        <div className="flex items-center justify-evenly w-full max-w-[200px] md:max-w-none">
          <Shuffle
            onClick={handleShuffle}
            className={`h-5 w-5 cursor-pointer transition-colors ${isShuffled ? "text-green-500" : "text-gray-500 hover:text-white"}`}
          />
          <SkipBack
            onClick={handleSkipPrevious}
            className="h-5 w-5 cursor-pointer hover:text-white transition-colors"
          />

          <div
            onClick={handlePlayPause}
            className="bg-white rounded-full p-2 cursor-pointer hover:scale-105 transition-transform active:scale-95 shadow-xl"
          >
            {isPlaying ? (
              <Pause className="h-7 w-7 text-black fill-black" />
            ) : (
              <Play className="h-7 w-7 text-black fill-black ml-1" />
            )}
          </div>

          <SkipForward
            onClick={handleSkipNext}
            className="h-5 w-5 cursor-pointer hover:text-white transition-colors"
          />

          <div className="relative group" onClick={handleRepeat}>
            <Repeat
              className={`h-5 w-5 cursor-pointer transition-colors ${repeatMode !== "off" ? "text-green-500" : "text-gray-500 hover:text-white"}`}
            />
            {repeatMode === "track" && (
              <span className="absolute -top-1 -right-1 bg-green-500 text-[8px] text-black font-bold rounded-full w-3 h-3 flex items-center justify-center">
                1
              </span>
            )}
          </div>
        </div>

        {/* Thanh tua nhạc (Seek Bar) */}
        <div className="flex items-center space-x-2 w-full text-[10px] text-gray-400">
          <p className="w-8 text-right tabular-nums">
            {formatTime(progressMs)}
          </p>
          <input
            type="range"
            min={0}
            max={durationMs}
            value={progressMs}
            onChange={handleSeek}
            className="flex-grow cursor-pointer accent-white hover:accent-green-500 h-1 bg-gray-600 rounded-lg appearance-none transition-all outline-none"
          />
          <p className="w-8 tabular-nums">{formatTime(durationMs)}</p>
        </div>
      </div>

      {/* Khối bên phải: Âm lượng & Nút đăng xuất */}
      <div className="flex items-center space-x-3 md:space-x-4 justify-end pr-5">
        <div className="flex items-center space-x-2">
          <VolumeX
            onClick={() => setVolume(0)}
            className="h-5 w-5 cursor-pointer hover:text-white text-gray-500 transition-colors"
          />
          <input
            className="w-14 md:w-28 cursor-pointer accent-green-500 h-1 bg-gray-600 rounded-lg appearance-none outline-none"
            type="range"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            min={0}
            max={100}
          />
          <Volume2
            onClick={() => setVolume(100)}
            className="h-5 w-5 cursor-pointer hover:text-white text-gray-500 transition-colors"
          />
        </div>

        <button
          style={{ cursor: "pointer !important" }} // Ép buộc trình duyệt
          onClick={() => signOut({ callbackUrl: "/dashboard" })}
          className="flex items-center cursor-pointer space-x-2 text-gray-400 hover:text-white hover:bg-gray-800 transition-all ml-4 border border-gray-700 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
        >
          <LogOut className="h-3 w-3" />
          <span className="hidden lg:inline">Thoát</span>
        </button>
      </div>
    </div>
  );
}
