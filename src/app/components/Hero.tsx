"use client";

import { abi } from "@/abi/abi";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDuration } from "@/utils/format-time";
import { getCurrentPhaseData } from "@/utils/get-current-phase-data";
import { getProofFor } from "@/utils/get-merkle-proof";
import { getMintedCount } from "@/utils/get-minted-count";
import { getPhaseMintedCount } from "@/utils/get-phase-minted-count";
import moment from "moment";
import { Kode_Mono, Poppins } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaDiscord, FaDotCircle, FaFileContract } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { TbShieldCheckeredFilled } from "react-icons/tb";
import { toast } from "sonner";
import { Address } from "viem";
import {
  useAccount,
  useBalance,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

type MintInfo = {
  name: string;
  description: string;
  symbol: string;
  phases: number;
  totalSupply: number;
  contract: string;
  allowedMints: number[];
  phaseNames: string[];
  twitter: string;
  discord: string;
};

type PhaseInfo = {
  startTime: string;
  endTime: string;
  mintPrice: string;
  mintableSupply: string;
  maxMintPerWallet: string;
  mintedCount: string;
};

const poppins = Poppins({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-poppins",
});

const kodeMono = Kode_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-kodeMono",
});

function Hero({ mintData }: { mintData: MintInfo }) {
  const { address } = useAccount();
  const { data: balance } = useBalance({ address });
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [minted, setMinted] = useState(0);
  const [currentPhaseData, setCurrentPhaseData] = useState<null | PhaseInfo>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const {
    data: hash,
    isPending,
    error,
    writeContractAsync,
  } = useWriteContract();

  const { isSuccess: isConfirmed, error: writeError } =
    useWaitForTransactionReceipt({
      hash,
    });

  const mint = async () => {
    if (!address) {
      toast.error("Please connect your wallet to mint");
      return;
    }
    const contractAddress = mintData.contract;
    if (!contractAddress) {
      toast.error("Contract address not found");
      return;
    }
    if (!currentPhaseData) {
      toast.error("Phase data not found");
      return;
    }
    if (
      (balance?.value || 0) <
      parseInt(currentPhaseData.mintPrice) * quantity
    ) {
      toast.error("Insufficient balance");
      return;
    }
    try {
      if (parseInt(currentPhaseData.maxMintPerWallet) > 0) {
        const phaseMintedCount = await getPhaseMintedCount(
          contractAddress,
          currentPhase,
          address
        );
        if (
          parseInt(phaseMintedCount) + quantity >
          parseInt(currentPhaseData.maxMintPerWallet)
        ) {
          toast.error(
            "You are exceeding the maximum mint allowance for this phase"
          );
          return;
        }
      }
      setLoading(true);
      const allowedMints = parseInt(currentPhaseData.maxMintPerWallet);
      let merkleProof: string[] = [];
      if (currentPhase < mintData.phases - 1) {
        merkleProof = getProofFor(address, allowedMints, currentPhase);
        if (merkleProof.length === 0) {
          toast.error("You are not whitelisted for this phase");
          return;
        }
      }
      await writeContractAsync({
        address: contractAddress as Address,
        abi,
        functionName: "mint",
        args: [currentPhase, merkleProof, allowedMints, quantity],
        value: BigInt(parseInt(currentPhaseData.mintPrice) * quantity),
      });
    } catch (e) {
      console.log(e);
      toast.error("An error occurred");
      setLoading(false);
    }
  };

  // Enhanced useEffect for error handling
  useEffect(() => {
    // Handle transaction confirmation
    if (isConfirmed && hash) {
      toast.success("Minted successfully!");
      setLoading(false);
      return;
    }

    // Handle pending state
    if (isPending) {
      toast.info("Transaction pending...");
    }

    // Handle errors from useWriteContract
    if (error && loading) {
      setLoading(false);
      toast.error(error.message || "Transaction reverted");
      console.error("Write contract error:", error);
    }

    //Handle errors from transaction receipt
    if (writeError && loading) {
      setLoading(false);
      console.log(writeError);
      toast.error(writeError.message || "Transaction failed");
      console.error("Transaction receipt error:", writeError);
    }
  }, [isConfirmed, isPending, error, writeError, hash]);

  useEffect(() => {
    let id: NodeJS.Timeout;
    setDataLoading(true);
    setQuantity(1);
    getCurrentPhaseData({
      contractAddress: mintData.contract,
      phaseIndex: currentPhase,
    })
      .then((data) => {
        setCurrentPhaseData(data);
        setDataLoading(false);
        id = setInterval(() => {
          getCurrentPhaseData({
            contractAddress: mintData.contract,
            phaseIndex: currentPhase,
          }).then((data) => {
            setCurrentPhaseData(data);
          });
        }, 10000);
      })
      .finally(() => {
        setDataLoading(false);
      });
    return () => clearInterval(id);
  }, [currentPhase]);

  useEffect(() => {
    let id: NodeJS.Timeout;
    getMintedCount({ contractAddress: mintData.contract }).then((data) => {
      setMinted(data);
      id = setInterval(() => {
        getMintedCount({ contractAddress: mintData.contract }).then((data) => {
          setMinted(data);
        });
      }, 10000);
    });
    return () => clearInterval(id);
  }, []);

  return (
    <main className="w-full min-h-[calc(100vh-4rem)] xl:h-[calc(100vh-4rem)] flex px-4 py-12 md:px-12 pt-4 justify-center items-center">
      <div className="min-h-[70vh] xl:h-[80vh] w-full flex flex-col xl:flex-row justify-center items-center gap-8">
        <div className="h-full flex flex-col justify-center gap-4 w-full md:w-[60%] xl:w-[35%]">
          <div className="flex w-full items-center justify-between mb-2">
            <h6
              className={`text-white ${kodeMono.className} text-2xl font-bold`}
            >
              {mintData.symbol}
            </h6>
            <div className="flex items-center gap-8 text-white text-2xl bg-transparent">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Link
                      href={`https://testnet.purrsec.com/address/${mintData.contract}`}
                      target="_blank"
                    >
                      <FaFileContract />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Contract</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Link href={mintData.twitter} target="_blank">
                      <FaXTwitter />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Twitter</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Link href={mintData.discord} target="_blank">
                      <FaDiscord />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Discord</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <div
            className={`h-[70vh] xl:h-[90%] bg-gradient-to-b from-[#107BDA] to-[#747CE6] w-full rounded-sm flex justify-center items-center p-8`}
          >
            <Image
              src="/Home/chillguy.jpg"
              alt="logo"
              width={100}
              height={100}
              className="h-full w-full rounded-sm object-cover"
            />
          </div>
          <h6
            className={`text-white text-center ${kodeMono.className} text-md font-bold`}
          >
            {mintData.description}
          </h6>
        </div>
        <div className="flex flex-col justify-center items-start gap-4 h-[70vh] xl:h-[80%] w-full md:w-[60%] xl:w-[35%]">
          <div
            className="w-full min-h-[20%] bg-gradient-to-b from-[#107BDA] to-[#747CE6]"
            style={{
              clipPath:
                "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
            }}
          >
            <div className="h-full w-full p-8 flex flex-col items-center justify-between gap-2">
              <h4
                className={`${poppins.className} text-white text-xl self-start`}
              >
                Total Minted: <span className="text-green-400">{minted}</span>/
                {mintData.totalSupply}
              </h4>
              <Progress
                value={(minted / mintData.totalSupply) * 100}
                className="h-[2rem] text-white"
              />
            </div>
          </div>
          <div
            className={`h-[90%] w-full rounded-xl flex flex-col justify-start items-center
             bg-gradient-to-b from-[#107BDA] to-[#747CE6] px-4 md:px-8 py-10 pb-4 overflow-y-hidden gap-2`}
          >
            <div className="w-full flex items-center h-[10%]">
              {Array.from({ length: mintData.phases }).map((_, i) => (
                <button
                  key={i}
                  className={`w-full border-b-2 flex flex-col justify-center text-black items-center cursor-pointer pb-2 gap-2 ${
                    poppins.className
                  } font-extrabold text-sm md:text-md ${
                    i === currentPhase ? "border-black" : "border-white"
                  }`}
                  onClick={() => setCurrentPhase(i)}
                  disabled={loading}
                >
                  <div className="w-full flex items-center justify-center text-center gap-[2px]">
                    {i === currentPhase && (
                      <FaDotCircle className="text-black bg-white rounded-full" />
                    )}
                    PHASE {i + 1}
                  </div>
                  <p>{mintData.phaseNames[i]}</p>
                </button>
              ))}
            </div>
            {dataLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-t-transparent border-black-500"></div>
              </div>
            ) : (
              currentPhaseData && (
                <>
                  <div className="w-full flex flex-col gap-4 mt-4 overflow-y-auto h-[80%] hide-scrollbar">
                    <div className="flex flex-col gap-2">
                      {Date.now() <
                        parseInt(currentPhaseData.startTime) * 1000 && (
                        <>
                          <h5
                            className={`${poppins.className} text-white text-md`}
                          >
                            STARTS IN
                          </h5>
                          <p className={`text-white ${kodeMono.className}`}>
                            {formatDuration(
                              moment.duration(
                                moment
                                  .unix(parseInt(currentPhaseData.startTime))
                                  .diff(moment())
                              )
                            )}
                          </p>
                        </>
                      )}
                      {Date.now() >=
                        parseInt(currentPhaseData.startTime) * 1000 &&
                        Date.now() <=
                          parseInt(currentPhaseData.endTime) * 1000 && (
                          <>
                            <h5
                              className={`${poppins.className} text-white text-md`}
                            >
                              ENDS IN
                            </h5>
                            <p className={`text-white ${kodeMono.className}`}>
                              {formatDuration(
                                moment.duration(
                                  moment
                                    .unix(parseInt(currentPhaseData.endTime))
                                    .diff(moment())
                                )
                              )}
                            </p>
                          </>
                        )}
                      {Date.now() >
                        parseInt(currentPhaseData.endTime) * 1000 && (
                        <>
                          <h5
                            className={`${poppins.className} text-white text-md`}
                          >
                            ENDED
                          </h5>
                          <p className={`text-white ${kodeMono.className}`}>
                            {formatDuration(
                              moment.duration(
                                moment().diff(
                                  moment.unix(
                                    parseInt(currentPhaseData.endTime)
                                  )
                                )
                              )
                            )}
                          </p>
                        </>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <h4 className={`${poppins.className} text-white text-md`}>
                        MINTED
                      </h4>

                      <div className="w-full flex justify-between items-center gap-4">
                        <p className={`text-white ${kodeMono.className}`}>
                          {`${parseInt(currentPhaseData.mintedCount)}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <h4 className={`${poppins.className} text-white text-md`}>
                        Mint Price
                      </h4>
                      <p className={`${kodeMono.className} text-white`}>
                        {parseInt(currentPhaseData.mintPrice) / 10 ** 18} HYPE
                      </p>
                    </div>
                    {parseInt(currentPhaseData.maxMintPerWallet) > 0 && (
                      <div className="flex flex-col gap-2">
                        <h4
                          className={`${poppins.className} text-white text-md`}
                        >
                          Max Mint Per Wallet
                        </h4>
                        <p className={`${kodeMono.className} text-white`}>
                          {parseInt(currentPhaseData.maxMintPerWallet)}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="w-full flex justify-center gap-4 h-[15%]">
                    <div
                      className={`
                        bg-white text-black px-8 py-2 w-[50%] rounded-xs`}
                      style={{
                        clipPath:
                          "polygon(0 0, 100% 0, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
                      }}
                    >
                      <button
                        className={`font-bold flex items-center justify-center cursor-pointer w-full h-full z-10 disabled:cursor-default disabled:opacity-30`}
                        onClick={mint}
                        disabled={
                          loading ||
                          !(
                            Date.now() >=
                              parseInt(currentPhaseData.startTime) * 1000 &&
                            Date.now() <=
                              parseInt(currentPhaseData.endTime) * 1000
                          ) ||
                          !currentPhaseData ||
                          currentPhaseData.mintedCount ===
                            currentPhaseData.mintableSupply ||
                          minted === mintData.totalSupply
                        }
                      >
                        MINT
                      </button>
                    </div>
                    <div
                      className={`flex justify-between items-center gap-3 bg-[#2F3962] w-[40%] px-4 py-2 rounded-xs`}
                    >
                      <button
                        className="text-white bg-black h-full flex items-center justify-center px-2 border-[0.02px] border-white rounded-xs cursor-pointer disabled:cursor-default disabled:opacity-30"
                        onClick={() => {
                          if (quantity === 1) return;
                          setQuantity(quantity - 1);
                        }}
                        disabled={loading}
                      >
                        -
                      </button>
                      <span className="text-white font-bold">× {quantity}</span>
                      <button
                        className="text-white bg-black h-full flex items-center justify-center px-2 border-[0.02px] border-white rounded-xs cursor-pointer disabled:cursor-default disabled:opacity-30"
                        onClick={() => {
                          if (
                            (parseInt(currentPhaseData.maxMintPerWallet) > 0 &&
                              quantity ===
                                parseInt(currentPhaseData.maxMintPerWallet)) ||
                            quantity ===
                              parseInt(currentPhaseData.mintableSupply) -
                                parseInt(currentPhaseData.mintedCount) ||
                            quantity === 15
                          )
                            return;
                          setQuantity(quantity + 1);
                        }}
                        disabled={loading}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Hero;
