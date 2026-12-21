import { handleWorkbook } from "../_lib/assets.js";
import { methodNotAllowed } from "../_lib/http.js";

export async function GET(request: Request): Promise<Response> {
  return handleWorkbook(request);
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
