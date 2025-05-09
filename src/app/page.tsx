import { Kode_Mono } from "next/font/google";
import Header from "./components/Header";
import Hero from "./components/Hero";

async function getMintInfo() {
  return {
    name: "Chillguy",
    description: "I am just a chill guy.",
    symbol: "Chillguy",
    phases: 1,
    totalSupply: 50,
    contract: "0x127A4c0d47D4fE18B9f373915F52C66214BB065e",
    allowedMints: [3],
    phaseNames: ["Public"],
    twitter: "https://x.com/David__Goyal",
    discord: "",
  };
}

const kodeMono = Kode_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-kodeMono",
});

export default async function Home() {
  const data = await getMintInfo();

  return (
    <>
      <div className="min-h-screen w-screen bg-[url(/Home/bg.png)] bg-cover bg-center">
        <Header />
        <Hero mintData={data} />
      </div>
    </>
  );
}
