import { handleVideo } from "../_lib/assets";
import { methodNotAllowed } from "../_lib/http";

export async function GET(request: Request): Promise<Response> {
  return handleVideo(request);
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
