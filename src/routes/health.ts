/**
 * Health check endpoint.
 * Reports the configured networks and registry contract IDs.
 */

import { Router, Request, Response } from "express";
import { DidResolverService } from "../services";

export function createHealthRouter(resolverService: DidResolverService): Router {
  const router = Router();

  router.get("/health", (_req: Request, res: Response) => {
    const config = resolverService.getConfig();
    res.json({
      status: "ok",
      network: config.network,
      rpcUrl: config.rpcUrl,
      registryContractId: config.registryContractId,
    });
  });

  return router;
}
