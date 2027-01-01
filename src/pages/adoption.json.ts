import type { APIRoute } from 'astro';
import adoption from '../data/adoption.json';

// The adoption snapshot is published as a static JSON document at
// /adoption.json. It is the same data module the community page renders, so
// the page and the machine-readable file cannot drift apart.
export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(adoption, null, 2)}\n`, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
  });
