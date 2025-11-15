import { NextRequest, NextResponse } from "next/server";
import { remoteUserApi } from "@/lib/api/remote-db";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const response = await remoteUserApi.login(username, password);

    if (!response.success) {
      return NextResponse.json(
        { error: response.error || "Login failed" },
        { status: 401 }
      );
    }

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set("session", response.data.sessionToken || "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({
      success: true,
      message: "Login successful",
      user: response.data.user,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      {
        error: "An error occurred during login",
      },
      { status: 500 }
    );
  }
}

