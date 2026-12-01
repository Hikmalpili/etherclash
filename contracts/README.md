
# EtherClash Smart Contracts

EtherClash: Battle of Realms is a Web3 turn-based
card battle game that combines off-chain gameplay
with blockchain-based NFT ownership.

## Features

- ERC-721 NFT card ownership
- Card type registration
- NFT minting and transfer
- Card evolution
- Card fusion with burn-and-mint mechanics
- On-chain fusion recipe registry
- NFT metadata management
- Reentrancy protection
- Transaction rollback protection

## Technology Stack

- Solidity 0.8.39
- Hardhat 3
- OpenZeppelin Contracts 5
- TypeScript
- Viem
- Ethereum Sepolia Testnet (planned)
- IPFS Metadata (planned)

## Project Structure

contracts/
  EtherClashNFT.sol
  mocks/
    MockNFTReceiver.sol

test/
  EtherClashNFT.ts
  CardFusion.ts
  Security.ts

ignition/
  modules/ (planned)

hardhat.config.ts
package.json
tsconfig.json

## Installation

```bash
npm ci
```

## Compilation

```bash
npx hardhat compile
```

## Testing

```bash
npx hardhat test
```

## Type Checking

```bash
npx tsc --noEmit
```

## Test Results

| Test Suite | Passed |
| --- | ---: |
| EtherClashNFT | 26 |
| Card Fusion | 25 |
| Security Testing | 9 |
| Total | 60 |

## Card Evolution

Cards can evolve through three stages:

- Stage 0: Base Card
- Stage 1: First Evolution
- Stage 2: Final Evolution

Evolution preserves the original NFT token ID
and ownership while updating its metadata.

Player experience and level validation will be
handled by the off-chain backend.

## Card Fusion

Players can combine two eligible NFT cards
to create a new NFT card.

Requirements:

- Both cards must belong to the caller.
- Both cards must have reached evolution stage 1.
- A valid fusion recipe must exist.
- Fusion result metadata must be configured.

The original NFTs are burned and a new NFT
is minted in a single atomic transaction.

## Security

The smart contract implements:

- OpenZeppelin Ownable access control
- OpenZeppelin ReentrancyGuard
- NFT ownership validation
- Metadata validation
- Checks-Effects-Interactions pattern
- ERC-721 receiver compatibility checks
- Atomic fusion transactions

The contract has passed local automated tests
but has not undergone an independent security audit.

## Network

Target network: Ethereum Sepolia Testnet

Required configuration variables:

- SEPOLIA_RPC_URL
- SEPOLIA_PRIVATE_KEY

Never commit private keys or credentials.

## Development Status

- Smart Contract Development: Completed
- Security Hardening: Completed
- Automated Testing: Completed
- Sepolia Deployment: Pending
- Contract Verification: Pending
- Backend Integration: Pending
- Frontend Integration: Pending

This project is developed for educational
and portfolio purposes.
