import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../../lib/supabaseAdmin";

export async function GET(
  request: Request,
  { params }: any
) {
  const auth =
    request.headers.get(
      "authorization"
    );

  const expected =
    `Bearer ${process.env.RACE_RESULTS_API_SECRET}`;

  if (auth !== expected) {
    return NextResponse.json(
      {
        ok: false,
        reason:
          "unauthorized",
      },
      {
        status: 401,
      }
    );
  }

  const { id, fileName } =
    params;

  const path =
    `${id}/${fileName}`;

  const {
    data,
    error,
  } =
    await supabaseAdmin.storage
      .from(
        "race-submissions"
      )
      .download(path);

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error.message,
      },
      {
        status: 404,
      }
    );
  }

  return new Response(
    data,
    {
      headers: {
        "Content-Type":
          data.type ||
          "application/octet-stream",
      },
    }
  );
}