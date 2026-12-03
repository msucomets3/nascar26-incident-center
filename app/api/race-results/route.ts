import { sendDiscordResults } from "../../../lib/sendDiscordResults";
import { findDiscordMember } from "../../../lib/findDiscordMember";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export async function POST(
  request: Request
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

  const testMode =
    new URL(request.url)
      .searchParams.get(
        "test"
      ) === "1";

  const formData =
    await request.formData();

  const series =
    formData.get(
      "series"
    );

  const winnerName =
    formData.get(
      "winnerName"
    );

    const pointsLeaderName =
  formData.get(
    "pointsLeaderName"
  );

  const message =
    formData.get(
      "message"
    );

    const type =
  formData.get(
    "type"
  );

const submissionId =
  formData.get(
    "submissionId"
  );

const status =
  formData.get(
    "status"
  );  

console.log(
  "TYPE:",
  type
);

if (
  type !==
    "race-results" &&
  type !==
    "race-preview" &&
  type !==
    "schedule" &&
  type !==
    "rosters" &&
  type !==
    "admin-alert"
) {


  return NextResponse.json(
    {
      ok: false,
      reason:
        "unknown type",
    },
    {
      status: 400,
    }
  );
}

  const files =
  formData.getAll(
    "files"
  );

console.log(
  "FILES RECEIVED:",
  files.length
);

for (const file of files) {
  if (file instanceof File) {
    console.log(
      "FILE:",
      file.name,
      file.type,
      file.size
    );
  }
}  

  console.log(
    "TEST MODE:",
    testMode
  );

  console.log(
    "SERIES:",
    series
  );

  console.log(
    "WINNER:",
    winnerName
  );

  console.log(
  "MESSAGE:",
  message
);

let roleId = "";
let channelId = "";

if (testMode) {
  channelId =
    "1572637024861683875";

  if (
    series ===
    "Redline Cup Series"
  ) {
    roleId =
      "1488331337428373614";
  } else if (
    series ===
    "Grand National Series"
  ) {
    roleId =
      "1488331424791793736";
  } else if (
    series ===
    "Rapid Response Truck Series"
  ) {
    roleId =
      "1493809179012366419";
  }

} else if (
  type ===
  "race-preview"
) {
  channelId =
    "1445436012447662163";

  if (
    series ===
    "Redline Cup Series"
  ) {
    roleId =
      "1488331337428373614";
  } else if (
    series ===
    "Grand National Series"
  ) {
    roleId =
      "1488331424791793736";
  } else if (
    series ===
    "Rapid Response Truck Series"
  ) {
    roleId =
      "1493809179012366419";
  }

} else if (
  type ===
  "schedule"
) {
  if (
    series ===
    "Redline Cup Series"
  ) {
    channelId =
      "1443812408727699622";

    roleId =
      "1488331337428373614";
  } else if (
    series ===
    "Grand National Series"
  ) {
    channelId =
      "1457132034169376810";

    roleId =
      "1488331424791793736";
  } else if (
    series ===
    "Rapid Response Truck Series"
  ) {
    channelId =
      "1493795722624110625";

    roleId =
      "1493809179012366419";
  }

} else if (
  type ===
  "rosters"
) {
  if (
    series ===
    "Redline Cup Series"
  ) {
    channelId =
      "1544092654227161148";
  } else if (
    series ===
    "Grand National Series"
  ) {
    channelId =
      "1504179243817504819";
  } else if (
    series ===
    "Rapid Response Truck Series"
  ) {
    channelId =
      "1544093017554554930";
  }

} else if (
  type ===
  "admin-alert"
) {
  channelId =
    "1577740549983572259";

} else if (
  series ===
  "Redline Cup Series"
) {
  channelId =
    "1544427262370127893";

  roleId =
    "1488331337428373614";

} else if (
  series ===
  "Grand National Series"
) {
  channelId =
    "1544428008750972958";

  roleId =
    "1488331424791793736";

} else if (
  series ===
  "Rapid Response Truck Series"
) {
  channelId =
    "1544428401346084964";

  roleId =
    "1493809179012366419";
} else {
  return NextResponse.json(
    {
      ok: false,
      reason:
        "unknown series",
    },
    {
      status: 400,
    }
  );
}

if (
  type === "admin-alert" &&
  typeof submissionId === "string" &&
  typeof status === "string"
) {
  await supabaseAdmin
    .from(
      "race_submissions"
    )
    .update({
      status
    })
    .eq(
      "id",
      submissionId
    );

  console.log(
    "Submission unlocked:",
    submissionId,
    status
  );
}

const validFiles =
  files.filter(
    (file): file is File =>
      file instanceof File
  );

const fingerprint =
  formData.get(
    "fingerprint"
  );

if (
  type === "rosters"
) {
  console.log(
    "FINGERPRINT:",
    fingerprint
  );
}

let finalMessage =
  `${message}`;

if (
  type === "race-results"
) {
  if (
    typeof winnerName ===
    "string"
  ) {
    const winner =
      await findDiscordMember(
        winnerName
      );

    if (winner) {
      finalMessage =
        finalMessage.replaceAll(
          winnerName,
          `<@${winner.id}>`
        );
    }
  }

  if (
    typeof pointsLeaderName ===
    "string"
  ) {
    const pointsLeader =
      await findDiscordMember(
        pointsLeaderName
      );

    if (pointsLeader) {
      finalMessage =
        finalMessage.replaceAll(
          pointsLeaderName,
          `<@${pointsLeader.id}>`
        );
    }
  }
}

const content =
  type === "rosters" ||
  type === "admin-alert"
    ? `${finalMessage}`
    : `<@&${roleId}>

${finalMessage}`;

console.log(
  "FINAL MESSAGE:",
  finalMessage
);

await sendDiscordResults(
  content,
  channelId,
  validFiles
);

return NextResponse.json({
  ok: true,
});
}