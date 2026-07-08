/**
 * DID Resolution route.
 *
 * GET  /1.0/identifiers/{did}  — W3C/DIF DID Resolution (§5.7)
 * GET  /v1/dids/stellar/{did}  — Raw on-chain DidRecord (§3.2)
 */

import { Router, Request, Response } from "express";
import { DidResolverService } from "../services";

export function createResolutionRouter(resolverService: DidResolverService): Router {
  const router = Router();

  // W3C/DIF DID Resolution — §5.7
  router.get(
    "/1.0/identifiers/:did",
    async (req: Request, res: Response) => {
      const { did } = req.params;
      const result = await resolverService.resolve(did);

      const errorCode = result.didResolutionMetadata.error;
      if (errorCode) {
        switch (errorCode) {
          case "invalidDid":
            return res.status(400).json(result);
          case "notFound":
            return res.status(404).json(result);
          case "representationNotSupported":
            return res.status(406).json(result);
          case "methodNotSupported":
            return res.status(501).json(result);
          case "internalError":
            return res.status(502).json(result);
          default:
            return res.status(500).json(result);
        }
      }

      if (result.didDocumentMetadata.deactivated) {
        return res.status(410).json(result);
      }

      res.status(200).json(result);
    },
  );

  // Raw on-chain DidRecord — §3.2
  router.get(
    "/v1/dids/stellar/:did",
    async (req: Request, res: Response) => {
      const { did } = req.params;
      const record = await resolverService.fetchRawRecord(did);

      if (record.deactivated) {
        return res.status(410).json(record);
      }

      res.json(record);
    },
  );

  return router;
}
