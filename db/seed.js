import "dotenv/config";
import bcrypt from "bcrypt";
import db from "#db/client";

import { createUser } from "#db/queries/users";
import { createPlaylist } from "#db/queries/playlists";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import { createTrack } from "#db/queries/tracks";

// await db.connect();
// await seed();
// await db.end();
// console.log("🌱 Database seeded.");

async function seed() {
  console.log("🌱 Starting database seed...");

  //at least 2 users w/passw
  const hashedPassword1 = await bcrypt.hash("password123", 10);
  const hashedPassword2 = await bcrypt.hash("securepas456", 10);

  //helper to insert users and grab return obj
  const user1 = await createUser("music_lover99", hashedPassword1);
  const user2 = await createUser("rock_fanatic", hashedPassword2);

  //seed the tracks first
  for (let i = 1; i <= 20; i++) {
    // await createPlaylist("Playlist " + i, "lorem ipsum playlist description");
    // await createTrack("Track " + i, i * 50000);
    await createTrack("Track " + i, i * 50000);
  }

  //create playlist
  const playlist1 = await createPlaylist(
    "User 1 Playlist",
    "My fvaourite songs",
    user1.id,
  );
  const playlist2 = await createPlaylist(
    "User 2 Playlist",
    "Rock with me list",
    user2.id,
  );

  //attach 5 tracks
  // for (let i = 1; i <= 15; i++) {
  //   const playlistId = 1 + Math.floor(i / 2);
  //   await createPlaylistTrack(playlistId, i);
  // }
  for (let trackId = 6; trackId <= 10; trackId++) {
    await createPlaylistTrack(playlist2.id, trackId);
  }
  console.log(
    "Database successfully seeded with users, playlists, and tracks!",
  );
}
async function run() {
  try {
    await db.connect();
    await seed();
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    await db.end();
  }
}

run();
