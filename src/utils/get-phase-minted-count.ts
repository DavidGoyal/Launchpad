import { abi, provider } from "@/constants/constant";
import { ethers } from "ethers";

export const getPhaseMintedCount = async (
  contractAddress: string,
  phaseIndex: number,
  address: string
) => {
  try {
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const phaseMintedCount = await contract.phaseWalletMintedCount(
      phaseIndex,
      address
    );
    return phaseMintedCount.toString();
  } catch (error) {
    console.log(error);
    return 0;
  }
};
