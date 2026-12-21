import { NextResponse } from "next/server";
import {
  AdminForbiddenError,
  AdminGateLockedError,
  AdminUnauthorizedError,
  AdminValidationError,
} from "@/lib/admin/auth";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AdminValidationError("Request body must be valid JSON.");
  }
}

export function adminErrorResponse(error: unknown): NextResponse {
  if (error instanceof AdminUnauthorizedError) {
    return NextResponse.json(
      { error: error.code, message: error.message },
      { status: 401 }
    );
  }
  if (error instanceof AdminGateLockedError) {
    return NextResponse.json(
      { error: error.code, message: error.message },
      { status: 403 }
    );
  }
  if (error instanceof AdminForbiddenError) {
    return NextResponse.json(
      { error: error.code, message: error.message },
      { status: 403 }
    );
  }
  if (error instanceof AdminValidationError) {
    return NextResponse.json(
      { error: error.code, message: error.message },
      { status: 400 }
    );
  }

  const message =
    error instanceof Error ? error.message : "Admin operation failed.";
  return NextResponse.json(
    { error: "ADMIN_INTERNAL_ERROR", message },
    { status: 500 }
  );
}
