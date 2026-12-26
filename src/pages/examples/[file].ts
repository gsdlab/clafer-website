import type { APIRoute } from 'astro';
import { RAW_EXAMPLE_FILES } from '../../data/examples';

export function getStaticPaths() {
  return Object.keys(RAW_EXAMPLE_FILES).map((file) => ({
    params: { file },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const file = params.file ?? '';
  const body = RAW_EXAMPLE_FILES[file];
  if (!body) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
