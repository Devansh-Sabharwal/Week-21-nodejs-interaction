// Can you write a process that polls through the complete blockchain to see what USDT balance
//  0x587EFaEe4f308aB2795ca35A27Dff8c1dfAF9e3f has ?
import { JsonRpcProvider, ethers, id } from "ethers";
import dotnev from "dotenv";
dotnev.config();
const RPC_URL = process.env.RPC_URL;

const provider = new JsonRpcProvider(RPC_URL);

const ADDRESS =
  "0x000000000000000000000000587efaee4f308ab2795ca35a27dff8c1dfaf9e3f";
const CONTRACT = "0xdAC17F958D2ee523a2206206994597C13D831ec7";

let debit = 0;
let credit = 0;

async function pollBlockRange(fromBlock: number, toBlock: number) {
  // outgoing (debit)
  const outgoing = await provider.getLogs({
    address: CONTRACT,
    fromBlock,
    toBlock,
    topics: [id("Transfer(address,address,uint256)"), ADDRESS],
  });

  // incoming (credit)
  const incoming = await provider.getLogs({
    address: CONTRACT,
    fromBlock,
    toBlock,
    topics: [id("Transfer(address,address,uint256)"), null, ADDRESS],
  });

  outgoing.forEach((log) => {
    const value = ethers.toBigInt(log.data);
    debit += parseFloat(ethers.formatUnits(value, 6));
  });

  incoming.forEach((log) => {
    const value = ethers.toBigInt(log.data);
    credit += parseFloat(ethers.formatUnits(value, 6));
  });

  console.log(
    `Scanned blocks ${fromBlock}-${toBlock}, subtotal: +${credit} / -${debit}`
  );
}

async function main() {
  const latest = await provider.getBlockNumber();
  const STEP = 10_000;
  const START_BLOCK = 4634748; // USDT deployment

  for (let i = START_BLOCK; i <= latest; i += STEP) {
    await pollBlockRange(i, Math.min(i + STEP - 1, latest));
  }

  const balance = credit - debit;
  console.log("Approx. balance:", balance.toFixed(6), "USDT");
}

main();
//dont run mf you will get ratelimited.
