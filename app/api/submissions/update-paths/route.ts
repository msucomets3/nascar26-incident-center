import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export async function POST(
  request: Request
) {
  try {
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

    const body =
      await request.json();

    const {
  submissionId,
  stage1_path,
  stage2_path,
  final1_path,
  final2_path,
  final3_path,
} = body;


    const { error } =
      await supabaseAdmin
        .from(
          "race_submissions"
        )
.update({
  stage1_path,
  stage2_path,
  final1_path,
  final2_path,
  final3_path,
})

        .eq(
          "id",
          submissionId
        );

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error:
            error.message,
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      ok: true,
    });
  } catch (error) {
    console.error(
      "Update paths failed:",
      error
    );

    return NextResponse.json(
      {
        ok: false,
      },
      {
        status: 500,
      }
    );
  }
}