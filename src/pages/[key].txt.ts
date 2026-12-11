// The IndexNow key file. Only the exact key answers.
import type { APIRoute } from 'astro';
import { getVisibility } from '../kit/settings';

export const GET: APIRoute = async ({ params }) => {
  const { indexNowKey } = await getVisibility();
  return indexNowKey && params.key === indexNowKey
    ? new Response(indexNowKey, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    : new Response('Not found', { status: 404 });
};
