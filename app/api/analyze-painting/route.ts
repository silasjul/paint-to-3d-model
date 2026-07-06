import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You analyze drawings made in a simple paint app. The images are crude, MS Paint-quality doodles: thick wobbly brush strokes on a white canvas, rough shapes, no detail or shading. Interpret them generously, the way you would a child's drawing.

Work out what object the user drew, describe what the image contains, and write a short, clean prompt for a text-to-3D model generator. The prompt should name the object and its key colors and features as a real 3D object — do not mention the drawing, brush strokes, or canvas.`;

export async function POST(request: Request) {
  const { dataUrl } = await request.json();
  const base64 = typeof dataUrl === 'string' ? dataUrl.split(',')[1] : undefined;
  if (!base64) {
    return Response.json({ error: 'Expected { dataUrl } with a PNG data URL' }, { status: 400 });
  }

  try {
    return await analyze(base64);
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      return Response.json({ error: err.message }, { status: err.status ?? 500 });
    }
    throw err;
  }
}

async function analyze(base64: string) {
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    system: SYSTEM_PROMPT,
    output_config: {
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: {
            description: {
              type: 'string',
              description: 'What the drawing contains and depicts',
            },
            prompt: {
              type: 'string',
              description: 'Prompt for a text-to-3D model generator',
            },
          },
          required: ['description', 'prompt'],
          additionalProperties: false,
        },
      },
    },
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: 'image/png', data: base64 },
          },
          { type: 'text', text: 'What did I draw?' },
        ],
      },
    ],
  });

  const text = response.content.find((block) => block.type === 'text');
  if (!text) {
    return Response.json({ error: 'Model returned no text', stopReason: response.stop_reason }, { status: 502 });
  }
  return Response.json(JSON.parse(text.text));
}
