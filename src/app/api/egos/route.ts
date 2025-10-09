import { remoteEgoApi } from '@/lib/api/remote-db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = {
      sinner: searchParams.get('sinner'),
      search: searchParams.get('search'),
    };

    const response = await remoteEgoApi.getAll(filters);
    
    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch EGOs',
        data: []
      }, 
      { status: 500 }
    );
  }
}
