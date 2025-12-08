import { NextRequest, NextResponse } from "next/server";
import { remoteLikesApi } from "@/lib/api/remote-db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const identity_id = searchParams.get("identity_id");
    const egoskill_id = searchParams.get("egoskill_id");
    
    const filters: any = {};
    if (userId) filters.userId = parseInt(userId);
    if (identity_id) filters.identity_id = parseInt(identity_id);
    if (egoskill_id) filters.egoskill_id = parseInt(egoskill_id);
    
    const response = await remoteLikesApi.getAll(filters);
    
    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch likes",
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

    const response = await remoteLikesApi.create(body);

    if (response.success) {
      return NextResponse.json(response, { status: 201 });
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create like",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const userId = body.user_id;
    
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const response = await remoteLikesApi.delete(body);

    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete like",
      },
      { status: 500 }
    );
  }
}

