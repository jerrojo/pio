import { z } from "zod";
import { locales } from "../../../lib/domain";
import { lessonFor } from "../../../lib/lessons";
import {
  guard,
  errorResponse,
  readLimited,
  signVoice,
} from "../../../lib/security";
export const runtime = "nodejs";
// A class: its phrases, each signed so Pío's voice will say it.
export async function POST(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  try {
    const bytes = await readLimited(request, 1000);
    let json: unknown;
    try {
      json = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw new Error("invalid-input");
    }
    const input = z
      .object({
        id: z.string().min(1).max(40),
        native: z.enum(locales),
        target: z.enum(locales),
      })
      .safeParse(json);
    const lesson =
      input.success &&
      lessonFor(input.data.id, input.data.native, input.data.target);
    if (!input.success || !lesson)
      return Response.json({ code: "invalid-input" }, { status: 400 });
    return Response.json(
      {
        ...lesson,
        items: lesson.items.map((item) => ({
          ...item,
          proof: signVoice(item.text, input.data.target),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
