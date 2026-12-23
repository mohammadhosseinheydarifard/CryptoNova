
import { NextRequest, NextResponse } from "next/server";

const DJANGO_BASE_URL = "http://127.0.0.1:8000";

async function proxyToDjango(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const prefix = "/api/django";

  const djangoPath = pathname.slice(prefix.length);
  const targetUrl = `${DJANGO_BASE_URL}/api${djangoPath}${request.nextUrl.search}`;

  const headers = new Headers(request.headers);

  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("accept-encoding");

  const method = request.method.toUpperCase();

  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  try {
    const response = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers(response.headers);

    responseHeaders.delete("connection");
    responseHeaders.delete("transfer-encoding");
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");

    return new NextResponse(
      method === "HEAD" ? null : await response.arrayBuffer(),
      {
        status: response.status,
        headers: responseHeaders,
      }
    );
  } catch (error) {
    console.error("Django proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Could not connect to Django backend.",
      },
      { status: 502 }
    );
  }
}

export {
  proxyToDjango as GET,
  proxyToDjango as POST,
  proxyToDjango as PUT,
  proxyToDjango as PATCH,
  proxyToDjango as DELETE,
  proxyToDjango as OPTIONS,
  proxyToDjango as HEAD,
};
