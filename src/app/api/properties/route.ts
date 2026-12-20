
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export const runtime = "nodejs";

const propertySchema = z.object({
  title: z.string().trim().min(3).max(150),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(100),
  zip_code: z.string().trim().regex(/^\d{5}$/),
  price: z.number().positive(),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().min(0),
  square_feet: z.number().int().positive(),
});

function getUserClient(token?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Supabase configuration is missing.");
  }

  return createClient(url, key, {
    global: token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined,
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  try {
    const supabase = getUserClient();

    const { data, error } = await supabase
      .from("properties")
      .select(
        "id, title, address, city, zip_code, price, bedrooms, bathrooms, square_feet, status"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Unable to load properties." },
        { status: 500 }
      );
    }

    return NextResponse.json({ properties: data });
  } catch {
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const supabase = getUserClient(token);

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Invalid authentication." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = propertySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid property data.", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("properties")
      .insert({
        ...parsed.data,
        owner_id: authData.user.id,
        status: "draft",
        is_approved: false,
      })
      .select(
        "id, title, address, city, zip_code, price, bedrooms, bathrooms, square_feet, status"
      )
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to create property." },
        { status: 403 }
      );
    }

    return NextResponse.json({ property: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const id = new URL(request.url).searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Property ID is required." },
        { status: 400 }
      );
    }

    const supabase = getUserClient(token);

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Invalid authentication." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = propertySchema.partial().safeParse(body);

    if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
      return NextResponse.json(
        { error: "Invalid or empty property update." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("properties")
      .update(parsed.data)
      .eq("id", id)
      .select(
        "id, title, address, city, zip_code, price, bedrooms, bathrooms, square_feet, status"
      )
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Unable to update property. Check ownership and listing status." },
        { status: 403 }
      );
    }

    return NextResponse.json({ property: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}
