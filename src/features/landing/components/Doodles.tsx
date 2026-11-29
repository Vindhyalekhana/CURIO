"use client";

import React from "react";

// Hand-drawn organic curved arrow pointing to features
export function DoodleArrow({
  className = "",
  direction = "down-right",
}: {
  className?: string;
  direction?: "down-right" | "down-left" | "up-right" | "right-down" | "curve-up";
}) {
  const getPath = () => {
    switch (direction) {
      case "down-right":
        return {
          d: "M 10,10 C 25,25 45,15 60,35 C 75,55 85,45 100,75",
          head: "M 92,68 L 101,76 L 102,64",
          viewBox: "0 0 110 85",
        };
      case "down-left":
        return {
          d: "M 95,10 C 80,25 60,15 45,35 C 30,55 20,45 10,75",
          head: "M 18,68 L 9,76 L 8,64",
          viewBox: "0 0 110 85",
        };
      case "right-down":
        return {
          d: "M 5,20 C 35,5 75,10 90,35 C 100,55 95,75 80,95",
          head: "M 89,88 L 79,96 L 76,84",
          viewBox: "0 0 110 105",
        };
      case "curve-up":
        return {
          d: "M 10,70 C 40,75 75,65 85,40 C 95,20 100,10 115,5",
          head: "M 105,12 L 116,4 L 114,17",
          viewBox: "0 0 125 80",
        };
      default:
        return {
          d: "M 10,10 Q 50,40 90,30 T 110,70",
          head: "M 102,62 L 110,71 L 112,59",
          viewBox: "0 0 120 80",
        };
    }
  };

  const { d, head, viewBox } = getPath();

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block overflow-visible stroke-current ${className}`}
    >
      <path
        d={d}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-80"
        strokeDasharray="180"
        strokeDashoffset="0"
      />
      <path
        d={head}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-80"
      />
    </svg>
  );
}

// Hand-drawn wavy brush underline
export function DoodleUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full overflow-visible ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d="M 3,11 C 35,14 70,8 105,10 C 145,12 180,7 215,11 C 225,12 235,10 238,9"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 12,14 C 55,16 110,13 165,15 C 190,16 220,13 232,13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-60"
      />
    </svg>
  );
}

// Hand-drawn loose sketch circle
export function DoodleCircle({
  children,
  className = "",
  circleColor = "text-[#B85D3B]",
}: {
  children: React.ReactNode;
  className?: string;
  circleColor?: string;
}) {
  return (
    <span className={`relative inline-block px-2.5 py-0.5 ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 140 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`absolute inset-0 w-full h-full pointer-events-none -top-1 -left-1 scale-110 overflow-visible ${circleColor}`}
        preserveAspectRatio="none"
      >
        <path
          d="M 12,25 C 10,12 35,6 70,5 C 110,4 134,14 133,26 C 132,38 104,46 65,46 C 25,46 7,37 9,24 C 10,16 28,10 55,8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-75"
        />
      </svg>
    </span>
  );
}

// Hand-drawn sparkle / ink stars
export function DoodleSparkle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-5 h-5 inline-block ${className}`}
    >
      <path
        d="M12 2 C12 7 14 10 19 12 C14 14 12 17 12 22 C12 17 10 14 5 12 C10 10 12 7 12 2 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Hand-drawn ink heart doodle
export function DoodleHeart({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-6 h-6 inline-block ${className}`}
    >
      <path
        d="M 16,28 C 14,24 5,17 4,11 C 3,5 9,2 14,5 C 15,6 16,8 16,8 C 16,8 17,6 18,5 C 23,2 29,5 28,11 C 27,17 18,24 16,28 Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Hand-drawn vintage ink stamp
export function DoodleStamp({
  text,
  subtext,
  className = "",
}: {
  text: string;
  subtext?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center border-2 border-dashed border-[#B85D3B]/70 rounded-md px-3 py-1.5 -rotate-3 select-none ${className}`}
    >
      <span className="font-serif tracking-[0.2em] uppercase font-bold text-xs text-[#B85D3B]">
        {text}
      </span>
      {subtext && (
        <span className="font-handwriting text-sm text-[#B85D3B]/90 -mt-0.5">
          {subtext}
        </span>
      )}
    </div>
  );
}

// Translucent Washi Tape Strip
export function WashiTape({
  className = "",
  color = "amber",
}: {
  className?: string;
  color?: "amber" | "sage" | "rose" | "cream";
}) {
  const bgColors = {
    amber: "bg-[#F3E7CA]/90 border-amber-300/40 text-amber-900/60",
    sage: "bg-[#E3EBDC]/90 border-emerald-300/40 text-emerald-900/60",
    rose: "bg-[#F6E3DD]/90 border-rose-300/40 text-rose-900/60",
    cream: "bg-[#FAF5EA]/90 border-stone-300/50 text-stone-700/60",
  };

  return (
    <div
      className={`h-4.5 w-16 sm:w-20 rounded-[1px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-dashed ${bgColors[color]} flex items-center justify-center select-none pointer-events-none ${className}`}
      style={{
        maskImage:
          "radial-gradient(circle, #000 90%, transparent 100%)",
      }}
    >
      <div className="w-full h-full flex justify-between px-1 opacity-25">
        <div className="w-0.5 h-full bg-current" />
        <div className="w-0.5 h-full bg-current" />
        <div className="w-0.5 h-full bg-current" />
      </div>
    </div>
  );
}

// Pinned Handwritten Sticky Note Component
export function HandwrittenStickyNote({
  note,
  authorOrDate,
  color = "yellow",
  rotate = "-rotate-1",
  tapeColor = "amber",
  className = "",
}: {
  note: string;
  authorOrDate?: string;
  color?: "yellow" | "rose" | "sage" | "blue";
  rotate?: string;
  tapeColor?: "amber" | "sage" | "rose" | "cream";
  className?: string;
}) {
  const noteColors = {
    yellow: "bg-[#FEFCE8] border-[#FEF08A] text-[#422006]",
    rose: "bg-[#FFF1F2] border-[#FECDD3] text-[#4C0519]",
    sage: "bg-[#F0FDF4] border-[#BBF7D0] text-[#052E16]",
    blue: "bg-[#F0F9FF] border-[#BAE6FD] text-[#082F49]",
  };

  return (
    <div
      className={`relative p-4 rounded shadow-md border ${noteColors[color]} ${rotate} transition-transform hover:rotate-0 hover:scale-[1.02] duration-200 ${className}`}
    >
      {/* Tape on top center */}
      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20">
        <WashiTape color={tapeColor} className="-rotate-1" />
      </div>

      <p className="font-handwriting text-xl sm:text-2xl leading-snug pt-1">
        “{note}”
      </p>

      {authorOrDate && (
        <div className="mt-2 text-right">
          <span className="font-handwriting text-base sm:text-lg opacity-75">
            — {authorOrDate}
          </span>
        </div>
      )}
    </div>
  );
}
