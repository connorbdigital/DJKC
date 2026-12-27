// @ts-nocheck
"use client";

import { useState } from "react";
import { Play, X } from "lucide-react";

export default function VideoSection({
  videoId,
  title,
  description,
  thumbnail,
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative rounded-2xl overflow-hidden">
      {!isPlaying ? (
        <div
          className="relative group cursor-pointer"
          onClick={() => setIsPlaying(true)}
        >
          {/* Thumbnail */}
          <div className="aspect-video bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center">
            {thumbnail ? (
              <img
                src={thumbnail}
                alt={title}
                className="w-full h-full object-cover" loading="lazy" decoding="async" />
            ) : (
              <div className="text-center p-8">
                <h3 className="text-3xl font-black text-white mb-2">{title}</h3>
                <p className="text-white/70">{description}</p>
              </div>
            )}
          </div>

          {/* Play button overlay */}
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center group-hover:scale-110 transition-transform">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                <Play
                  className="w-8 h-8 text-[#9333EA] ml-1"
                  fill="currentColor"
                />
              </div>
            </div>
          </div>

          {/* Duration badge */}
          <div className="absolute bottom-4 right-4 px-3 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-sm font-medium">
            2:30
          </div>
        </div>
      ) : (
        <div className="relative aspect-video bg-black">
          {/* YouTube embed */}
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />

          {/* Close button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsPlaying(false);
            }}
            className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 rounded-full text-white transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
