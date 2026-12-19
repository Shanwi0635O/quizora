import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  try {
    const admin = createAdminClient();
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category');
    const search = searchParams.get('search')?.trim().toLowerCase();

    let query = admin
      .from('quizzes')
      .select('*, categories(*), questions(id)')
      .eq('is_published', true)
      .eq('is_archived', false)
      .order('created_at', { ascending: true });

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let quizzes = (data ?? []).map((q) => ({
      ...q,
      question_count: Array.isArray(q.questions) ? q.questions.length : 0,
      questions: undefined,
    }));

    if (categorySlug && categorySlug !== 'all') {
      quizzes = quizzes.filter((q) => q.categories?.slug === categorySlug);
    }

    if (search) {
      quizzes = quizzes.filter(
        (q) =>
          q.title.toLowerCase().includes(search) ||
          q.description.toLowerCase().includes(search) ||
          q.categories?.name?.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ quizzes });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load quizzes' },
      { status: 500 }
    );
  }
}
