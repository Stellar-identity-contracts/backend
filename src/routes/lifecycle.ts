/**
 * DID Lifecycle endpoints.
 *
 * Implements the §4.6 prepare → sign → submit pattern:
 *   POST /v1/dids/stellar          — Prepare register
 *   POST /v1/dids/stellar/{did}/update     — Prepare update
 *   POST /v1/dids/stellar/{did}/transfer   — Prepare transfer_controller
 *   POST /v1/dids/stellar/{did}/deactivate — Prepare deactivate
 *   POST /v1/dids/stellar/submit           — Submit signed XDR
 *
 * The server NEVER holds private keys.
 */

import { Router, Request, Response } from "express";
import { TransactionService } from "../services";
import {
  PrepareRegisterRequest,
  PrepareUpdateRequest,
  PrepareTransferRequest,
  PrepareDeactivateRequest,
  SubmitRequest,
} from "../types";

export function createLifecycleRouter(txService: TransactionService): Router {
  const router = Router();

  // Prepare register
  router.post(
    "/v1/dids/stellar",
    async (req: Request<unknown, unknown, PrepareRegisterRequest>, res: Response) => {
      const { controller, data } = req.body;

      if (!controller || typeof controller !== "string") {
        return res.status(400).json({
          code: "invalidInput",
          message: "Field 'controller' is required and must be a string.",
        });
      }

      try {
        const result = await txService.prepareRegister(controller, data);
        res.status(200).json(result);
      } catch (err) {
        res.status(502).json({
          code: "internalError",
          message: "Failed to prepare registration transaction.",
        });
      }
    },
  );

  // Prepare update
  router.post(
    "/v1/dids/stellar/:did/update",
    async (req: Request<{ did: string }, unknown, PrepareUpdateRequest>, res: Response) => {
      const { controller, data, expectedVersion } = req.body;

      if (typeof expectedVersion !== "number") {
        return res.status(400).json({
          code: "invalidInput",
          message: "Field 'expectedVersion' is required and must be a number.",
        });
      }

      try {
        const result = await txService.prepareUpdate(controller, expectedVersion, data);
        res.status(200).json(result);
      } catch (err) {
        res.status(502).json({
          code: "internalError",
          message: "Failed to prepare update transaction.",
        });
      }
    },
  );

  // Prepare transfer
  router.post(
    "/v1/dids/stellar/:did/transfer",
    async (req: Request<{ did: string }, unknown, PrepareTransferRequest>, res: Response) => {
      const { newController, expectedVersion } = req.body;

      if (!newController) {
        return res.status(400).json({
          code: "invalidInput",
          message: "Field 'newController' is required.",
        });
      }

      try {
        const result = await txService.prepareTransfer(newController, expectedVersion);
        res.status(200).json(result);
      } catch (err) {
        res.status(502).json({
          code: "internalError",
          message: "Failed to prepare transfer transaction.",
        });
      }
    },
  );

  // Prepare deactivate
  router.post(
    "/v1/dids/stellar/:did/deactivate",
    async (req: Request<{ did: string }, unknown, PrepareDeactivateRequest>, res: Response) => {
      const { expectedVersion } = req.body;

      try {
        const result = await txService.prepareDeactivate(expectedVersion);
        res.status(200).json(result);
      } catch (err) {
        res.status(502).json({
          code: "internalError",
          message: "Failed to prepare deactivate transaction.",
        });
      }
    },
  );

  // Submit signed XDR
  router.post(
    "/v1/dids/stellar/submit",
    async (req: Request<unknown, unknown, SubmitRequest>, res: Response) => {
      const { signedXdr } = req.body;

      if (!signedXdr) {
        return res.status(400).json({
          code: "invalidInput",
          message: "Field 'signedXdr' is required.",
        });
      }

      try {
        const result = await txService.submit(signedXdr);
        res.status(200).json(result);
      } catch (err) {
        res.status(502).json({
          code: "internalError",
          message: "Failed to submit transaction.",
        });
      }
    },
  );

  return router;
}
