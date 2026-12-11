import { handleContact } from "@/lib/contact/handler";
import { serverDeps } from "@/lib/contact/server";
export const maxDuration = 10;
export function POST(request: Request) {
  return handleContact(request, serverDeps());
}
