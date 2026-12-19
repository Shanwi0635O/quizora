import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  try {
    const { user, profile, errorResponse } = await requireApiUser();
    if (errorResponse || !user || !profile) return errorResponse!;

    const admin = createAdminClient();
    const { data: attempts } = await admin
      .from('quiz_attempts')
      .select('*, quizzes(title, categories(name))')
      .eq('user_id', user.id)
      .in('status', ['submitted', 'expired'])
      .order('submitted_at', { ascending: false });

    return NextResponse.json({
      profile: {
        ...profile,
        email: user.email,
      },
      attempts: attempts ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load profile' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const body = await request.json();
    const fullName = typeof body?.full_name === 'string' ? body.full_name.trim() : '';

    if (fullName.length < 2 || fullName.length > 80) {
      return NextResponse.json(
        { error: 'Display name must be between 2 and 80 characters.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: updated, error } = await admin
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      profile: {
        ...updated,
        email: user.email,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update profile' },
      { status: 500 }
    );
  }
}
