import { NextRequest, NextResponse } from "next/server";
import { remoteUserApi } from "@/lib/api/remote-db";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("session");

    if (!session) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const response = await remoteUserApi.getCurrentUser(session.value);

    if (!response.success) {
      return NextResponse.json(
        { error: response.error || "Authentication failed" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: response.data,
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      {
        error: "An error occurred",
      },
      { status: 500 }
    );
  }
}

