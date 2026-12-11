import { handleToken } from "@/lib/contact/handler";
import { serverDeps } from "@/lib/contact/server";
export function GET(request: Request) {
  return handleToken(request, serverDeps());
}
