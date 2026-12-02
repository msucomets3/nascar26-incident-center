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

    const formData =
      await request.formData();

    const submissionId =
      formData.get(
        "submissionId"
      ) as string;

    const label =
      formData.get(
        "label"
      ) as string;

    const file =
      formData.get(
        "file"
      ) as File;

    if (
      !submissionId ||
      !label ||
      !file
    ) {
      return NextResponse.json(
        {
          ok: false,
          reason:
            "missing data",
        },
        {
          status: 400,
        }
      );
    }

    const extension =
      file.name
        .split(".")
        .pop();

    const path =
      `${submissionId}/${label}.${extension}`;

    const {
      error
    } =
      await supabaseAdmin.storage
        .from(
          "race-submissions"
        )
        .upload(
          path,
          file,
          {
            upsert: true,
          }
        );

    if (error) {
      console.error(
        "Upload failed:",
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
      path,
    });
  } catch (error) {
    console.error(
      "Submission upload failed:",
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