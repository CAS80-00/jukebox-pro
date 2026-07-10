import db from "#db/client";

export async function createUser(username, password) {
  const {
    rows: [user],
  } = await db.query(
    `
        INSERT INTO users (username, password)
        VALUES ($1, $2)
        RETURNING id, username;
        `,
    [username, password],
  );
  return user;
}
