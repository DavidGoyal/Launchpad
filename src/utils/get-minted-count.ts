"use server";

import { abi, provider } from "@/constants/constant";
import { ethers } from "ethers";

export async function getMintedCount({
  contractAddress,
}: {
  contractAddress: string;
}) {
  try {
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const mintedCount = await contract.mintedSupply();
    return mintedCount.toString();
  } catch (error) {
    console.log(error);
    return 0;
  }
}
