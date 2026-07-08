/** Types matching the did:stellar v0.1 specification and Soroban contract ABI */

// ─── DID Record ────────────────────────────────────────────────────────────────

/** Raw on-chain DID record as returned by the registry contract. */
export interface DidRecord {
  controller: string;
  data: string;
  version: number;
  deactivated: boolean;
}

// ─── Resolution ────────────────────────────────────────────────────────────────

/** DID Resolution Result per §5.7 of the did:stellar spec. */
export interface DidResolutionResult {
  didResolutionMetadata: DidResolutionMetadata;
  didDocument: DidDocument | null;
  didDocumentMetadata: DidDocumentMetadata;
}

export interface DidResolutionMetadata {
  contentType?: string;
  error?: string;
  [key: string]: unknown;
}

export interface DidDocument {
  "@context": string | string[];
  id: string;
  verificationMethod?: VerificationMethod[];
  authentication?: (string | VerificationMethod)[];
  assertionMethod?: (string | VerificationMethod)[];
  keyAgreement?: (string | VerificationMethod)[];
  alsoKnownAs?: string[];
  [key: string]: unknown;
}

export interface VerificationMethod {
  id: string;
  type: string;
  controller: string;
  publicKeyMultibase?: string;
}

export interface DidDocumentMetadata {
  created?: string;
  updated?: string;
  deactivated?: boolean;
  versionId?: string;
}

// ─── Lifecycle Operations ──────────────────────────────────────────────────────

export interface PrepareRegisterRequest {
  controller: string;
  data?: string;
}

export interface PrepareUpdateRequest {
  controller: string;
  data?: string;
  expectedVersion: number;
}

export interface PrepareTransferRequest {
  newController: string;
  expectedVersion: number;
}

export interface PrepareDeactivateRequest {
  expectedVersion: number;
}

export interface PrepareResponse {
  unsignedXdr: string;
  networkPassphrase: string;
}

export interface SubmitRequest {
  signedXdr: string;
}

export interface SubmitResponse {
  transactionHash: string;
  sequenceNumber: number;
}

// ─── Error Handling ────────────────────────────────────────────────────────────

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export enum RegistryError {
  AlreadyInitialized = 1,
  Unauthorized = 2,
  NotFound = 3,
  AlreadyDeactivated = 4,
  VersionMismatch = 5,
  AlreadyExists = 6,
  Overflow = 7,
  InvalidInput = 8,
}
