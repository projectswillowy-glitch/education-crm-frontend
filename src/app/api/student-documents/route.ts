import { backendFetch, getAuthToken } from "@/lib/api-client";
import type { NextRequest } from "next/server";

const endpoint = "/api/v1/workflows/admission-actions";
const maxBytes = 5 * 1024 * 1024;

function failure(error: unknown) {
  const status = error instanceof Error && "status" in error ? Number(error.status) : 500;
  const message = status === 400 && error instanceof Error ? error.message : "Unable to access this document";
  return Response.json({ message }, { status: status || 500 });
}

export async function POST(request: NextRequest) {
  if (request.headers.get("X-Student-Document") !== "upload" || !(await getAuthToken())) {
    return new Response(null, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > maxBytes + 65536) {
    return Response.json({ message: "File exceeds 5 MB" }, { status: 413 });
  }
  try {
    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File) || !file.size || file.size > maxBytes) {
      return Response.json({ message: "Choose a file up to 5 MB" }, { status: 400 });
    }
    const document = await backendFetch(endpoint + "/uploadStudentDocument", {
      method: "POST",
      body: JSON.stringify({
        admissionId: data.get("admissionId"),
        category: data.get("category"),
        fileName: file.name,
        notes: data.get("notes"),
        course: data.get("course") ?? undefined,
        college: data.get("college") ?? undefined,
        content: Buffer.from(await file.arrayBuffer()).toString("base64"),
      }),
    });
    return Response.json(document, { status: 201 });
  } catch (error) {
    return failure(error);
  }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const file = await backendFetch<{ content: string; mimeType: string }>(endpoint + "/viewStudentDocument", {
      method: "POST",
      body: JSON.stringify({ admissionId: params.get("admissionId"), documentId: params.get("documentId") }),
    });
    return new Response(Buffer.from(file.content, "base64"), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "sandbox; default-src 'none'",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    return failure(error);
  }
}
