import type { APIRoute } from 'astro';
import matrix from '../data/conformance-matrix.json';

// The conformance status matrix is published as a static JSON document at
// /conformance-matrix.json. It is the same data module the measurements page
// renders, so the page and the machine-readable file cannot drift apart.
export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(matrix, null, 2)}\n`, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
  });
