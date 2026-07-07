import { MESHY_BASE, meshyHeaders } from '../meshyClient';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!/^[\w-]+$/.test(id)) {
    return Response.json({ error: 'Invalid task id' }, { status: 400 });
  }

  const res = await fetch(`${MESHY_BASE}/${id}`, { headers: meshyHeaders() });
  const task = await res.json().catch(() => null);
  if (!res.ok) {
    return Response.json({ error: task?.message ?? res.statusText }, { status: res.status });
  }

  return Response.json({
    status: task.status,
    progress: task.progress ?? 0,
    modelUrl: task.model_urls?.glb ?? null,
    error: task.task_error?.message ?? null,
  });
}
