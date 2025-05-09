"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Pixelify_Sans } from "next/font/google";
import React from "react";

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify-sans",
  subsets: ["latin"],
});

function WalletButton() {
  return (
    <div className="relative">
      {/* Outer border layer */}
      <div
        className="absolute inset-0 z-0"
        style={{
          clipPath:
            "polygon(0 0, 100% 0, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
          border: "2px solid black",
        }}
      ></div>

      {/* Inner content layer */}
      <div
        className={`relative z-10 h-full px-[6px] font-bold flex justify-center items-center text-black ${pixelifySans.className}`}
        style={{
          clipPath:
            "polygon(0 0, 100% 0, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
        }}
      >
        <ConnectButton
          showBalance={false}
          chainStatus={{ smallScreen: "icon", largeScreen: "full" }}
          accountStatus={"address"}
        />
      </div>
    </div>
  );
}

export default WalletButton;
