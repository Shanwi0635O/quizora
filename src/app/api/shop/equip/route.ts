import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const body = await request.json();
    const hatId = body?.hatId === null ? null : typeof body?.hatId === 'string' ? body.hatId : undefined;

    if (hatId === undefined) {
      return NextResponse.json({ error: 'hatId (or null to unequip) is required.' }, { status: 400 });
    }

    const admin = createAdminClient();

    if (hatId !== null) {
      const { data: owned } = await admin
        .from('user_inventory')
        .select('id')
        .eq('user_id', user.id)
        .eq('hat_id', hatId)
        .maybeSingle();

      if (!owned) {
        return NextResponse.json(
          { error: 'You do not own this hat. Purchase it first.' },
          { status: 403 }
        );
      }
    }

    const { error } = await admin
      .from('profiles')
      .update({ equipped_hat_id: hatId })
      .eq('id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ equippedHatId: hatId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to equip hat' },
      { status: 500 }
    );
  }
}
