// Netlify runs this by itself each time a form submission passes its spam check. The file name is what connects it.
// This older style is used on purpose: unlike the newer event handler, it includes the submission id and file links.
import { handleRequest } from "../../src/lib/server/handleRequest.ts";
import type { Submission } from "../../src/lib/server/request.ts";

export default async function submissionCreated(req: Request) {
  const { payload } = (await req.json()) as { payload?: Submission };
  if (payload) await handleRequest(payload);
  return new Response(null, { status: 204 });
}
