import { useGenerationStore } from '@/stores/generationStore';

const POLL_INTERVAL_MS = 4000;

let runId = 0;

export function cancelGeneration() {
  runId++;
}

export async function generateModel(dataUrl: string) {
  const id = ++runId;
  const live = () => id === runId;
  const store = useGenerationStore.getState;
  store().beginGeneration();

  try {
    const analysis = await postJson('/api/analyze-painting', { dataUrl });
    console.log('Claude analysis:', analysis);
    const { prompt } = analysis;
    if (!live()) return;
    store().setProgress(8);

    store().setStage('preview');
    const { taskId: previewId } = await postJson('/api/meshy', {
      mode: 'preview',
      prompt: String(prompt).slice(0, 600),
    });
    await pollTask(previewId, (p) => 8 + p * 0.47, live);
    if (!live()) return;

    store().setStage('refine');
    const { taskId: refineId } = await postJson('/api/meshy', {
      mode: 'refine',
      previewTaskId: previewId,
    });
    const glbUrl = await pollTask(refineId, (p) => 55 + p * 0.41, live);
    if (!live()) return;

    store().setStage('loading');
    store().setProgress(97);
    store().setModelUrl(`/api/meshy/model?url=${encodeURIComponent(glbUrl)}`);
  } catch (err) {
    if (live()) {
      store().fail(err instanceof Error ? err.message : 'Generation failed');
    }
  }
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? res.statusText);
  return json;
}

async function pollTask(
  taskId: string,
  mapProgress: (p: number) => number,
  live: () => boolean
): Promise<string> {
  for (;;) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    if (!live()) throw new Error('cancelled');

    const res = await fetch(`/api/meshy/${taskId}`);
    const task = await res.json().catch(() => null);
    if (!res.ok) throw new Error(task?.error ?? res.statusText);

    useGenerationStore.getState().setProgress(mapProgress(task.progress ?? 0));

    if (task.status === 'SUCCEEDED') {
      if (!task.modelUrl) throw new Error('Meshy returned no model URL');
      return task.modelUrl;
    }
    if (task.status === 'FAILED' || task.status === 'CANCELED') {
      throw new Error(task.error ?? 'Meshy task failed');
    }
  }
}
