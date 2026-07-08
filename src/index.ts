/**
 * Stellar Identity HTTP Resolver API
 *
 * Express server implementing:
 *   - W3C/DIF DID Resolution (§5.7)
 *   - Raw on-chain DidRecord lookup (§3.2)
 *   - Prepare → sign → submit lifecycle endpoints (§4.6)
 *   - Health check
 *   - Rate limiting, CORS, OpenAPI docs
 *
 * Environment variables:
 *   PORT                 HTTP port (default 3000)
 *   NETWORK              Stellar network: testnet | mainnet
 *   RPC_URL              Stellar RPC URL (optional, uses default per network)
 *   REGISTRY_CONTRACT_ID Registry contract ID (optional, uses default per network)
 *   CACHE_TTL_MS         Resolution cache TTL (default 30000)
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";

import {
  DidResolverService,
  TransactionService,
  CacheService,
} from "./services";
import {
  createHealthRouter,
  createResolutionRouter,
  createLifecycleRouter,
} from "./routes";
import { didApiRateLimiter, errorHandler } from "./middleware";

const PORT = parseInt(process.env.PORT || "3000", 10);
const NETWORK = (process.env.NETWORK || "testnet") as "testnet" | "mainnet";
const CACHE_TTL_MS = parseInt(process.env.CACHE_TTL_MS || "30000", 10);

const app = express();

// ─── Global middleware ─────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(didApiRateLimiter);

// ─── Services ──────────────────────────────────────────────────────────────────
const resolverService = new DidResolverService({
  network: NETWORK,
  rpcUrl: process.env.RPC_URL,
  registryContractId: process.env.REGISTRY_CONTRACT_ID,
});
const txService = new TransactionService(resolverService.getNetworkPassphrase());
const cacheService = new CacheService(CACHE_TTL_MS);

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use(createHealthRouter(resolverService));
app.use(createResolutionRouter(resolverService));
app.use(createLifecycleRouter(txService));

// OpenAPI / Swagger docs placeholder
app.get("/openapi.json", (_req, res) => {
  res.json({
    openapi: "3.1.0",
    info: {
      title: "Stellar Identity HTTP Resolver API",
      version: "0.1.0",
      description:
        "REST API wrapping the did:stellar resolver SDK. Provides DID resolution (§5.7), raw DidRecord lookup (§3.2), and lifecycle endpoints (§4.6) following the prepare → sign → submit pattern.",
    },
    servers: [{ url: "/" }],
    paths: {
      "/health": { get: { summary: "Liveness probe" } },
      "/1.0/identifiers/{did}": {
        get: {
          summary: "W3C/DIF DID Resolution",
          parameters: [
            { name: "did", in: "path", required: true, schema: { type: "string" } },
          ],
        },
      },
      "/v1/dids/stellar/{did}": {
        get: { summary: "Raw on-chain DidRecord" },
      },
      "/v1/dids/stellar": {
        post: { summary: "Prepare register transaction" },
      },
      "/v1/dids/stellar/{did}/update": {
        post: { summary: "Prepare update transaction" },
      },
      "/v1/dids/stellar/{did}/transfer": {
        post: { summary: "Prepare transfer transaction" },
      },
      "/v1/dids/stellar/{did}/deactivate": {
        post: { summary: "Prepare deactivate transaction" },
      },
      "/v1/dids/stellar/submit": {
        post: { summary: "Submit signed XDR" },
      },
    },
  });
});

// ─── Error handling ────────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ─────────────────────────────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[stellar-identity-backend] Server running on port ${PORT}`);
    console.log(`[stellar-identity-backend] Network: ${NETWORK}`);
    console.log(`[stellar-identity-backend] API docs: http://localhost:${PORT}/docs`);
  });
}

export default app;
