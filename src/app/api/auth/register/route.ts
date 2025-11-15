import { NextRequest, NextResponse } from "next/server";
import { remoteUserApi } from "@/lib/api/remote-db";

export async function POST(request: NextRequest) {
  try {
    const { username, email, password } = await request.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Username, email, and password are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate username length
    if (username.length < 3 || username.length > 50) {
      return NextResponse.json(
        { error: "Username must be between 3 and 50 characters" },
        { status: 400 }
      );
    }

    const response = await remoteUserApi.create({ username, email, password });

    if (!response.success) {
      return NextResponse.json(
        { error: response.error || "Registration failed" },
        { status: response.error?.includes("already") ? 409 : 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        user: response.data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        error: "An error occurred during registration",
      },
      { status: 500 }
    );
  }
}

