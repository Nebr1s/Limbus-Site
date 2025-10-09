import { remoteSinnerApi } from '@/lib/api/remote-db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const response = await remoteSinnerApi.getAll();
    
    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch sinners',
        data: []
      }, 
      { status: 500 }
    );
  }
}
