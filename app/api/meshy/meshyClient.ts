export const MESHY_BASE = 'https://api.meshy.ai/openapi/v2/text-to-3d';

export function meshyHeaders() {
  return {
    Authorization: `Bearer ${process.env.MESHY_API_KEY}`,
    'Content-Type': 'application/json',
  };
}
