import { handleVideo } from "../_lib/assets.js";
import { methodNotAllowed } from "../_lib/http.js";

export async function GET(request: Request): Promise<Response> {
  return handleVideo(request);
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
