import { MESHY_BASE, meshyHeaders } from './meshyClient';

export async function POST(request: Request) {
  const body = await request.json();

  let payload: Record<string, unknown>;
  if (body.mode === 'preview' && typeof body.prompt === 'string' && body.prompt.trim()) {
    payload = {
      mode: 'preview',
      prompt: body.prompt.slice(0, 600),
      ai_model: 'latest',
      target_formats: ['glb'],
    };
  } else if (body.mode === 'refine' && typeof body.previewTaskId === 'string' && body.previewTaskId) {
    payload = {
      mode: 'refine',
      preview_task_id: body.previewTaskId,
      enable_pbr: true,
      target_formats: ['glb'],
    };
  } else {
    return Response.json(
      { error: 'Expected { mode: "preview", prompt } or { mode: "refine", previewTaskId }' },
      { status: 400 }
    );
  }

  const res = await fetch(MESHY_BASE, {
    method: 'POST',
    headers: meshyHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    return Response.json({ error: json?.message ?? res.statusText }, { status: res.status });
  }
  return Response.json({ taskId: json.result });
}
