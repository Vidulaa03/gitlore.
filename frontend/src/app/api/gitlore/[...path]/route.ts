import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_INTERNAL_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8080";

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const subPath = path.join("/");
  const targetUrl = `${BACKEND_BASE}/api/${subPath}${req.nextUrl.search}`;

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    const cookie = req.headers.get("cookie");
    if (cookie) headers["cookie"] = cookie;

    const init: RequestInit = {
      method: req.method,
      headers,
      cache: "no-store",
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = await req.text();
      headers["Content-Type"] = "application/json";
    }

    const upstream = await fetch(targetUrl, init);
    const contentType = upstream.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const body = await upstream.text();

    // If upstream is another app on :8080 (e.g. HTML 404 or non-GitWrapped 404) or unauthenticated read:
    // return clean 200 JSON so browser DevTools stays free of spurious 404/401 noise in Demo/Public mode.
    if (subPath === "auth/me" && (!upstream.ok || !isJson)) {
      return NextResponse.json({
        authenticated: false,
        backendReachable: false,
        oauthConfigured: false,
      });
    }

    if (subPath.startsWith("recap/") && req.method === "GET" && !upstream.ok) {
      return NextResponse.json({ source: "demo", recap: null });
    }

    const res = new NextResponse(body, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType || "application/json",
      },
    });
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) {
      res.headers.set("set-cookie", setCookie);
    }
    return res;
  } catch {
    if (subPath === "auth/me") {
      return NextResponse.json({
        authenticated: false,
        backendReachable: false,
        oauthConfigured: false,
      });
    }
    if (subPath.startsWith("recap/") && req.method === "GET") {
      return NextResponse.json({ source: "demo", recap: null });
    }
    return NextResponse.json(
      {
        code: "backend_offline",
        message: "GitWrapped backend is not reachable on this host.",
      },
      { status: 503 }
    );
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}
