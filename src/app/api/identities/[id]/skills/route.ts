import { remoteIdentityApi } from '@/lib/api/remote-db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const identityId = parseInt(params.id);
    
    if (isNaN(identityId)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid identity ID',
          data: []
        }, 
        { status: 400 }
      );
    }

    // Get skills for this identity from the database
    const response = await remoteIdentityApi.getSkills(identityId);
    
    if (response.success) {
      return NextResponse.json(response);
    } else {
      return NextResponse.json(response, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch skills',
        data: []
      }, 
      { status: 500 }
    );
  }
}

