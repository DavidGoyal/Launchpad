"use server";

import { abi, provider } from "@/constants/constant";
import { ethers } from "ethers";

export async function getCurrentPhaseData({
  contractAddress,
  phaseIndex,
}: {
  contractAddress: string;
  phaseIndex: number;
}) {
  try {
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const phaseData = await contract.mintPhases(phaseIndex);
    const mintedCount = await contract.phaseMintedSupply(phaseIndex);
    const [startTime, endTime, mintPrice, mintableSupply, maxMintPerWallet] =
      phaseData;
    return {
      startTime: startTime.toString(),
      endTime: endTime.toString(),
      mintPrice: mintPrice.toString(),
      mintableSupply: mintableSupply.toString(),
      maxMintPerWallet: maxMintPerWallet.toString(),
      mintedCount: mintedCount.toString(),
    };
  } catch (error) {
    console.log(error);
    return null;
  }
}
