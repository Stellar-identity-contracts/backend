# Stellar Identity — Backend

HTTP Resolver API and backend services for the Stellar Identity infrastructure.

Wraps the [`@stellar-identity/did-stellar`](https://github.com/Stellar-identity-contracts/frontend) SDK and exposes DID resolution (§5.7) and lifecycle endpoints (§4.6) over REST following the did:stellar v0.1 specification.

## Quick Start

```bash
npm install
npm run build
npm start
```

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Liveness probe |
| `GET` | `/1.0/identifiers/{did}` | W3C/DIF DID resolution |
| `GET` | `/v1/dids/stellar/{did}` | Raw on-chain `DidRecord` |
| `POST` | `/v1/dids/stellar` | Prepare a register transaction |
| `POST` | `/v1/dids/stellar/{did}/update` | Prepare an update transaction |
| `POST` | `/v1/dids/stellar/{did}/transfer` | Prepare a transfer transaction |
| `POST` | `/v1/dids/stellar/{did}/deactivate` | Prepare a deactivate transaction |
| `POST` | `/v1/dids/stellar/submit` | Submit a signed XDR |

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP server port |
| `NETWORK` | `testnet` | Stellar network (`testnet` / `mainnet`) |
| `RPC_URL` | _(network default)_ | Stellar RPC endpoint |
| `REGISTRY_CONTRACT_ID` | _(network default)_ | Registry contract ID |
| `CACHE_TTL_MS` | `30000` | Resolution cache TTL |

## License

Apache License 2.0
