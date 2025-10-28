import { JsonRpcProvider, id } from "ethers";
import dotenv from "dotenv";
dotenv.config();
const RPC_URL = process.env.RPC_URL;

const provider = new JsonRpcProvider(RPC_URL);

async function pollBlock(blockNumber: number) {
  const logs = await provider.getLogs({
    address: "0xdac17f958d2ee523a2206206994597c13d831ec7",
    fromBlock: blockNumber,
    toBlock: blockNumber + 2,
    topics: [id("Transfer(address,address,uint256)")],
  });

  console.log(logs);
}

pollBlock(21493826);

// Block structure
// | Field                        | Meaning                                          |
// | ---------------------------- | ------------------------------------------------ |
// | `address`                    | Contract that emitted the log (USDT)             |
// | `topics[0]`                  | Event type (`Transfer(address,address,uint256)`) |
// | `topics[1]`                  | Sender address                                   |
// | `topics[2]`                  | Receiver address                                 |
// | `data`                       | Amount transferred (523.888565 USDT)             |
// | `transactionHash`            | Transaction identifier                           |
// | `blockNumber`                | Block height where it occurred                   |
// | `removed`                    | Whether the log is valid after reorg             |
// | `index` / `transactionIndex` | Position in block / transaction list             |
