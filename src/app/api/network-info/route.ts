import os from "node:os";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];

  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const info of entries) {
      if (info.family === "IPv4" && !info.internal) {
        addresses.push(info.address);
      }
    }
  }

  // Prefer standard private LAN ranges (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
  const preferred =
    addresses.find((ip) => ip.startsWith("192.168.")) ||
    addresses.find((ip) => ip.startsWith("10.")) ||
    addresses[0] ||
    null;

  return NextResponse.json({ lanIp: preferred, candidates: addresses });
}
