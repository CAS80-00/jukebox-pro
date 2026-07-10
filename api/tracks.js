import express from "express";
import { requireUser } from "../middleware/auth.js";
import db from "#db/client";

const tracksRouter = express.Router();

// GET /tracks/:id/playlists
tracksRouter.get("/:id/playlists", requireUser, async (req, res, next) => {
  const { id } = req.params;
  try {
    // Check if track exists first to satisfy the 404 test
    const {
      rows: [track],
    } = await db.query("SELECT * FROM tracks WHERE id = $1", [id]);
    if (!track) {
      return res.status(404).send("Track not found");
    }

    // Find playlists containing this track AND owned by this user
    const { rows } = await db.query(
      `SELECT playlists.* FROM playlists
       JOIN playlists_tracks ON playlists.id = playlists_tracks.playlist_id
       WHERE playlists_tracks.track_id = $1 AND playlists.user_id = $2`,
      [id, req.user.id],
    );

    res.status(200).json(rows);
  } catch (error) {
    next(error);
  }
});

export default tracksRouter;
