/**
 * Velocity UI registry index (shadcn format). Demo site only: scaffolded
 * projects don't get src/pages/r/ (velocity-manifest.json cleanup).
 */
import type { APIRoute } from 'astro';
import { registryIndex, registryOrigin } from '../../../scripts/ui-registry.mjs';

export const GET: APIRoute = () =>
  Response.json(registryIndex(process.cwd(), registryOrigin(import.meta.env.SITE)));
