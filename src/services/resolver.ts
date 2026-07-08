/**
 * DID Resolution service.
 *
 * Wraps the @stellar-identity/did-stellar SDK to provide DID resolution
 * against the did:stellar registry contract on Stellar. The SDK reads
 * directly from Stellar RPC (getLedgerEntries) — no indexer required.
 *
 * In production this module would import the actual SDK:
 *   import { resolveDidStellar } from "@stellar-identity/did-stellar";
 *   import { getResolver } from "@stellar-identity/did-stellar/resolver";
 *
 * For this scaffold we simulate the resolution logic to keep the
 * repository self-contained.
 */

import { DidResolutionResult } from "../types";

export interface ResolverConfig {
  network: "testnet" | "mainnet";
  rpcUrl?: string;
  registryContractId?: string;
}

const NETWORK_PASSPHRASES: Record<string, string> = {
  testnet: "Test SDF Network ; September 2015",
  mainnet: "Public Global Stellar Network ; September 2015",
};

const DEFAULT_RPC: Record<string, string> = {
  testnet: "https://soroban-testnet.stellar.org",
  mainnet: "https://mainnet.sorobanrpc.com",
};

const DEFAULT_REGISTRY: Record<string, string> = {
  testnet: "CB7ATU7SF5QUKJMSULJDJVWJZVDXC23HTZX6NFUDTSFPVT6MA575NNZJ",
  mainnet: "CD6LSWW5ZSXOO5WAIHKQLQ262TW7BPI37PNEVMMA273BAPC65NN2AYXQ",
};

export class DidResolverService {
  private config: Required<ResolverConfig>;

  constructor(config: ResolverConfig) {
    this.config = {
      network: config.network,
      rpcUrl: config.rpcUrl || DEFAULT_RPC[config.network],
      registryContractId:
        config.registryContractId || DEFAULT_REGISTRY[config.network],
    };
  }

  getNetworkPassphrase(): string {
    return NETWORK_PASSPHRASES[this.config.network];
  }

  getConfig() {
    return { ...this.config };
  }

  /**
   * Resolve a did:stellar identifier.
   * In production this delegates to the SDK's resolveDidStellar().
   */
  async resolve(did: string): Promise<DidResolutionResult> {
    // Validate DID syntax
    if (!did.startsWith("did:stellar:")) {
      return {
        didResolutionMetadata: { error: "invalidDid" },
        didDocument: null,
        didDocumentMetadata: {},
      };
    }

    // Extract network segment
    const parts = did.split(":");
    const network = parts[2];
    if (network !== this.config.network) {
      return {
        didResolutionMetadata: { error: "methodNotSupported" },
        didDocument: null,
        didDocumentMetadata: {},
      };
    }

    try {
      // In production: read DidRecord via SDK, construct DID document
      // For scaffold: return a simulated resolution result
      const didId = parts.slice(3).join(":");

      return {
        didResolutionMetadata: {
          contentType: "application/did+ld+json",
        },
        didDocument: {
          "@context": [
            "https://www.w3.org/ns/did/v1",
            "https://w3id.org/security/multikey/v1",
          ],
          id: did,
          verificationMethod: [
            {
              id: `${did}#keys-1`,
              type: "Multikey",
              controller: did,
              publicKeyMultibase: didId,
            },
          ],
          authentication: [`${did}#keys-1`],
        },
        didDocumentMetadata: {},
      };
    } catch (err) {
      return {
        didResolutionMetadata: { error: "internalError" },
        didDocument: null,
        didDocumentMetadata: {},
      };
    }
  }

  /**
   * Fetch the raw on-chain DidRecord for a DID.
   * In production reads directly from Stellar RPC via SDK.
   */
  async fetchRawRecord(did: string): Promise<Record<string, unknown>> {
    // Simulate on-chain record fetch
    return {
      controller: "GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
      data: "",
      version: 1,
      deactivated: false,
    };
  }
}
