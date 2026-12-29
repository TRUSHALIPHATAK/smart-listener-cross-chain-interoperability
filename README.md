# Smart Listener — Cross-Chain Interoperability

A distributed, listener-driven framework for cross-chain transaction validation and execution, inspired by the **Smart Listeners hybrid-optimistic inter-blockchain communication protocol** proposed by Bigiotti et al. (2025).

The system uses four independent off-chain listeners to monitor source-chain events, independently validate transactions, and authorize destination-chain execution through a **3-of-4 majority consensus mechanism** backed by individual cryptographic signatures.

The project includes an EVM-based implementation, a React monitoring dashboard, a REST API, a local dual-chain development environment, and a Sepolia escrow-based transfer workflow.

> **Project status:** Research and engineering prototype. The implementation does not claim cross-chain atomicity, guaranteed rollback, or production-grade security.

---

## Overview

Traditional cross-chain communication requires mechanisms to verify events on one blockchain before allowing corresponding operations on another. This project explores a distributed listener-based approach in which independent off-chain processes validate source-chain transactions and collectively authorize destination execution.

Instead of relying on a single centralized listener, the architecture deploys four independent listener processes. Each listener:

- Monitors events emitted by the configured source contract.
- Retrieves and validates authoritative transaction information.
- Constructs and signs a canonical transaction digest.
- Participates in the approval process.
- Contributes to destination execution once the required consensus threshold is reached.

A transaction requires at least **three distinct approvals out of four listeners** before destination execution can proceed.

## Key Features

| Component | Implementation |
|---|---|
| Source-chain contracts | Solidity-based transaction sender and escrow contracts |
| Destination-chain execution | Signature-verified EVM receiver |
| Distributed consensus | 3-of-4 listener majority |
| Cryptographic verification | Individual ECDSA signatures |
| Transaction coordination | Deterministic leader rotation |
| Backend | Node.js, TypeScript and Express |
| Real-time communication | WebSocket updates |
| Database | SQLite using sql.js |
| Frontend | React and Vite |
| Local blockchain environment | Two isolated Hardhat networks |
| Additional integration | Sepolia escrow workflow |
| Alternative destination | Hyperledger Fabric adapter stub |

## System Architecture

The system consists of three primary layers:

**1. Source Blockchain**

The source chain contains the smart contracts responsible for initiating transactions and emitting authoritative events. The listener network monitors these events and retrieves the corresponding transaction details.

**2. Distributed Listener Network**

Four independent listener processes (A, B, C and D) independently validate transactions and sign the canonical transaction digest.

The consensus mechanism requires three distinct valid approvals. A deterministic leader rotation mechanism coordinates execution without preventing all listeners from participating in voting.

**3. Destination Blockchain**

The destination receiver verifies the submitted signatures, checks the required approval threshold, validates transaction details and prevents replayed or expired authorizations before executing the corresponding operation.

### Transaction Lifecycle

1. A transaction is submitted to the source-chain `SenderContract`.
2. The contract emits a `TransactionSent` event.
3. All four listeners independently observe and validate the transaction.
4. Each listener signs the canonical transaction digest and records its vote.
5. Once three distinct valid approvals are available, the current leader coordinates destination execution.
6. The `DestinationReceiver` verifies the signatures and transaction parameters on-chain.
7. The destination contract executes the approved operation.
8. The dashboard updates the transaction status after destination confirmation.

**Important:** A successful source-chain submission does not mean that destination execution has succeeded. These are separate transactions and lifecycle stages.

## Consensus and Cryptographic Verification

The implementation uses a majority-vote mechanism with four independent listener identities.

- Total listeners: 4
- Required approvals: 3
- Consensus threshold: Strict majority
- Signature scheme: ECDSA
- Digest construction: Versioned, canonical `keccak256(abi.encode(...))`

The canonical digest binds the transaction authorization to relevant fields, including:

- Source transaction identifier and chain ID
- Destination chain and route identifiers
- Destination receiver
- Payload hash
- Recipient address
- Transfer mode and amount
- Transaction nonce and expiry deadline

Each listener produces an individual signature over the canonical digest.

The destination receiver independently recovers and verifies the signers, requires distinct authorized addresses, enforces the approval threshold, and checks replay and expiry conditions.

**This is not threshold cryptography.** The system uses multiple individual ECDSA signatures rather than a distributed threshold-signing protocol.

### Leader Rotation

The listener network implements deterministic leader rotation based on time intervals.

All listeners continue to participate in validation and voting, while the designated leader coordinates approval and destination execution. Pending approvals can be reconsidered in subsequent leadership rounds.

## Technology Stack

| Layer | Technologies |
|---|---|
| Smart Contracts | Solidity, Hardhat |
| Blockchain Interaction | ethers.js |
| Backend | Node.js, TypeScript, Express |
| Distributed Processes | Independent listener services |
| Consensus | Majority voting, ECDSA |
| Database | SQLite, sql.js |
| Frontend | React, TypeScript, Vite |
| Communication | REST API, WebSockets |
| Testing | Hardhat, Jest |
| Additional Integration | Sepolia, Hyperledger Fabric adapter stub |


## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- Git
- PowerShell 5.1 or later

Docker and native SQLite build tools are not required for the default local setup.

### 1. Clone the repository

```powershell
git clone https://github.com/TRUSHALIPHATAK/smart-listener-cross-chain-interoperability.git

cd smart-listener-cross-chain-interoperability
```

### 2. Install dependencies

```powershell
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Configure the necessary variables in `.env`.

Never commit `.env`, private keys, mnemonics, or other sensitive credentials.

### 4. Start the complete local environment

```powershell
.\start-all.ps1
```

The launcher starts the following services:

| Service | Address |
|---|---|
| Source Hardhat chain | `http://127.0.0.1:8545` |
| Destination Hardhat chain | `http://127.0.0.1:8546` |
| Backend API | `http://127.0.0.1:3001` |
| React dashboard | `http://127.0.0.1:5173` |

The launcher also handles contract deployment, listener startup and service readiness checks.

Open the dashboard:

```text
http://localhost:5173
```

The four listener processes operate independently and participate in the 3-of-4 approval workflow.

### 5. Manual startup

Alternatively, the services can be started separately.

**Terminal 1 — Source blockchain**

```powershell
npm run node
```

**Terminal 2 — Destination blockchain**

```powershell
npm run node:dest
```

**Terminal 3 — Deploy contracts**

```powershell
npm run deploy:local
npm run deploy:dest
```

**Terminal 4 — Backend API**

```powershell
npm run api
```

**Terminal 5 — Listener processes**

```powershell
npm run listeners
```

**Terminal 6 — Dashboard**

```powershell
npm run dev --workspace dashboard
```

Deployments must be configured for the corresponding listener and API environment before starting the services.

## API Reference

The Express backend exposes REST endpoints for transaction submission, monitoring and listener status.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API liveness |
| GET | `/api/ready` | Service and deployment readiness |
| GET | `/api/transactions` | Retrieve transactions |
| GET | `/api/transactions/:txId` | Retrieve transaction details and votes |
| GET | `/api/listeners` | Retrieve listener heartbeat information |
| GET | `/api/metrics` | Retrieve system metrics |
| POST | `/api/transactions/submit` | Submit a transaction through the configured backend wallet |

The dashboard communicates with the backend through the Vite API and WebSocket proxy.

## Sepolia Escrow Integration

The project also includes a Sepolia escrow-based ETH transfer workflow using the `SepoliaEscrow` contract.

This workflow is separate from the local dual-Hardhat-chain demonstration.

Its transaction lifecycle involves:

1. A depositor initiates an ETH deposit through MetaMask.
2. The escrow contract emits a `Deposited` event.
3. The four listener processes independently validate the escrow event and transaction state.
4. Listeners sign the escrow authorization digest.
5. Three distinct authorized signatures are required for release.
6. The listener coordinator submits the release transaction.
7. The escrow contract verifies the signatures before releasing the funds.

A depositor-only refund is available after the deposit deadline.

The Sepolia integration requires explicit deployment and environment configuration. The repository does not automatically deploy a Sepolia contract or submit real-network transactions through its default startup scripts.

## Testing and Diagnostics

The repository includes smart contract tests, listener unit tests and end-to-end testing support.

Run the test suites using:

```powershell
# Complete test suite
npm test

# Smart contract tests
npm run test:contracts

# Listener unit tests
npm run test:listener

# End-to-end smoke test
npm run test:e2e
```

Build and type-check the individual workspaces:

```powershell
npm --workspace listener run build

npm --workspace dashboard run build

npx tsc --noEmit -p .\dashboard\tsconfig.json
```

Run the diagnostic utility:

```powershell
npm run doctor
```

The diagnostic utility checks dependencies, configuration, RPC connectivity, deployment bytecode, API readiness and dashboard build output.

## Security Considerations and Limitations

This project is an experimental implementation and has several important limitations:

- **No cross-chain atomicity:** Source settlement and destination execution are separate transactions. A successful destination operation does not guarantee atomic source-chain settlement.
- **No true threshold signatures:** The implementation verifies multiple individual ECDSA signatures rather than using distributed threshold signing.
- **Fabric integration:** The Hyperledger Fabric destination adapter is currently a stub and requires a Fabric network and gateway integration.
- **Local development keys:** Hardhat accounts are deterministic development accounts and must never be reused on public networks.
- **Database scalability:** The default sql.js SQLite implementation is suitable for the prototype. PostgreSQL can be configured for heavier workloads.
- **Operational security:** Production deployment would require additional auditing, key management, monitoring and failure-recovery mechanisms.

## Future Scope

Potential areas for further development include:

- Integration with additional EVM-compatible networks.
- Completing the Hyperledger Fabric destination adapter.
- Enhanced listener fault tolerance and recovery.
- Improved transaction observability and monitoring.
- More extensive adversarial and security testing.
- Evaluation of alternative consensus and cryptographic authorization mechanisms.
- Deployment and validation across production-like blockchain environments.

## Acknowledgements

This project is inspired by the Smart Listeners hybrid-optimistic inter-blockchain communication protocol described by Bigiotti et al. (2025).

The implementation explores the practical engineering of distributed event monitoring, transaction validation, cryptographic authorization and cross-chain execution.

---

**Smart Listener — Cross-Chain Interoperability**

*Distributed validation. Cryptographic authorization. Majority-based execution.*