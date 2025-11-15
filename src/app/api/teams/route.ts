import { NextRequest, NextResponse } from "next/server";
import { remoteTeamApi } from "@/lib/api/remote-db";
import { cookies } from "next/headers";

// Helper to get user from request body or headers
async function getUserId(request: NextRequest): Promise<number | null> {
  try {
    // For now, we'll get user_id from the request body
    // In production, validate session token from cookies
    const body = await request.json().catch(() => ({}));
    return body.user_id || null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    
    const filters: any = {};
    if (userId) filters.userId = parseInt(userId);
    
    const response = await remoteTeamApi.getAll(filters);
    
    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch teams",
        data: [],
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const userId = body.user_id;
    
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const teamData = {
      ...body,
      user_id: userId,
    };

    const response = await remoteTeamApi.create(teamData);

    if (response.success) {
      return NextResponse.json(response, { status: 201 });
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create team",
      },
      { status: 500 }
    );
  }
}

