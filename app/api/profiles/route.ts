import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  wallet: z.string().min(32).max(64),
  display_name: z.string().min(1).max(80),
  avatar_url: z.string().url().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          wallet: body.wallet,
          display_name: body.display_name,
          avatar_url: body.avatar_url ?? null,
        },
        { onConflict: "wallet" }
      )
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ profile: data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error al guardar el perfil" },
      { status: 400 }
    );
  }
}
