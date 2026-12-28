import { NextRequest, NextResponse } from "next/server";
import { backendRequest } from "@/services/server/backend";
import { getSessionToken, isSameOrigin } from "@/services/server/session";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, { params }: RouteContext) {
  const { path } = await params;
  const isAllowed =
    ["projects", "jobs", "glossary"].includes(path[0]) ||
    (path[0] === "v1" && path[1] === "projects" && path[3] === "extractions");
  if (!isAllowed || path.some((part) => !/^[a-zA-Z0-9_-]+$/.test(part))) {
    return new NextResponse(null, { status: 404 });
  }

  const isRead = request.method === "GET" || request.method === "HEAD";
  if (!isRead && !isSameOrigin(request))
    return new NextResponse(null, { status: 403 });

  const token = await getSessionToken();
  if (!token)
    return NextResponse.json({ detail: "No active session." }, { status: 401 });

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType && !isRead) headers.set("content-type", contentType);

  try {
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers,
      signal: request.signal,
    };
    if (!isRead && request.body) {
      init.body = request.body;
      init.duplex = "half";
    }

    const response = await backendRequest(
      `/api/${path.join("/")}${request.nextUrl.search}`,
      token,
      init,
    );
    const responseHeaders = new Headers({
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "sandbox; default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    });
    for (const name of ["Content-Type", "Content-Disposition", "Retry-After"]) {
      const value = response.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    if (
      response.ok &&
      path.at(-1) === "export" &&
      !responseHeaders.has("Content-Disposition")
    ) {
      responseHeaders.set("Content-Disposition", "attachment");
    }
    return new NextResponse(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { detail: "The translation service is temporarily unavailable." },
      { status: 503 },
    );
  }
}

export {
  proxy as GET,
  proxy as HEAD,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
};
