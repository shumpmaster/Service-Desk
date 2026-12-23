// GET /api/ready: one part of a project's ready-made list (spec S-027, J2). Access-checked first (J8).
import { handleReady } from '../../lib/readyserve.js';

export function onRequest(context) {
  return handleReady(context);
}
