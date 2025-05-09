import { whitelist } from "@/constants/constant";
import { solidityPackedKeccak256 } from "ethers";
import keccak256 from "keccak256";
import { MerkleTree } from "merkletreejs";

export function getProofFor(
  address: string,
  allowedMints: number,
  phaseIndex: number
) {
  // Create leaf nodes

  const whitelistForPhase = whitelist[phaseIndex];
  const leaves = whitelistForPhase.map((entry) =>
    solidityPackedKeccak256(
      ["address", "uint256"],
      [entry.address.toLowerCase(), entry.allowedMints]
    )
  );

  // Create the Merkle Tree
  const merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const leaf = solidityPackedKeccak256(
    ["address", "uint256"],
    [address.toLowerCase(), allowedMints]
  );

  const proof = merkleTree.getHexProof(leaf);
  console.log(`🛡️ Proof for ${address}:`, proof);
  return proof;
}
