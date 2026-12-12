/**
 * One Velocity UI registry item, for `npx shadcn@latest add <site>/r/<name>.json`.
 * Built from component-registry.json; see scripts/ui-registry.mjs.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { registryItems, registryOrigin } from '../../../scripts/ui-registry.mjs';

export const getStaticPaths: GetStaticPaths = () =>
  registryItems(process.cwd(), registryOrigin(import.meta.env.SITE)).map((item) => ({
    params: { name: item.name },
    props: { item },
  }));

export const GET: APIRoute = ({ props }) => Response.json(props.item);
