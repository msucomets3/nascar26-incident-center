export async function findDiscordMember(
  displayName: string
) {
  const token =
    process.env.DISCORD_BOT_TOKEN;

  const guildId =
    process.env.DISCORD_GUILD_ID;

  if (
    !token ||
    !guildId ||
    !displayName
  ) {
    return null;
  }

  const response =
    await fetch(
      `https://discord.com/api/v10/guilds/${guildId}/members/search?query=${encodeURIComponent(displayName)}&limit=25`,
      {
        headers: {
          Authorization:
            `Bot ${token}`,
        },
      }
    );

  if (!response.ok) {
    console.error(
      "Discord member lookup failed:",
      await response.text()
    );

    return null;
  }

  const members =
    await response.json();

  console.log(
  "MEMBERS FOUND:",
  JSON.stringify(
    members,
    null,
    2
  )
);
    const match =
    members.find(
      (member: any) =>
        member.nick ===
          displayName ||
        member.user
          ?.username ===
          displayName
    );

if (!match) {
  console.log(
    "NO MATCH FOR:",
    displayName
  );

  return null;
}

console.log(
  "MATCH FOUND:",
  match.user.username,
  match.nick
);

return {
    id: match.user.id,
    username:
      match.user.username,
  };
}