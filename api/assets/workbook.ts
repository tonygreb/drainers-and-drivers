import { handleWorkbook } from "../_lib/assets";
import { methodNotAllowed } from "../_lib/http";

export async function GET(request: Request): Promise<Response> {
  return handleWorkbook(request);
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
