import { prisma } from "@/lib/prisma";
import { VERSION } from "@/lib/version";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", version: VERSION });
  } catch {
    return Response.json({ status: "database unreachable", version: VERSION }, { status: 503 });
  }
}
