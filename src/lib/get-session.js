import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getServerSession() {
  const reqHeaders = await headers();
  return await auth.api.getSession({
    headers: reqHeaders,
  });
}
