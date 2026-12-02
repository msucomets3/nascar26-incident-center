import { NextResponse } from "next/server";
import { supabase } from "../../../../lib/supabase";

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
      series,
      race,
      submittedBy,
      dnf_dq,
      admins,
      subs,
      notes,
    } = body;

    const {
      data,
      error,
    } = await supabase
      .from("race_submissions")
      .insert({
        series,
        race,
        submitted_by:
          submittedBy,
        dnf_dq,
        admins,
        subs,
        notes,
        status:
          "pending",
      })
      .select()
      .single();

    if (error) {
      console.error(
        "Failed to create submission:",
        error
      );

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
      submissionId:
        data.id,
    });
  } catch (error) {
    console.error(
      "Submission create failed:",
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