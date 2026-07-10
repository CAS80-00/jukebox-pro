import express from "express";
import { requireUser } from "../middleware/auth.js";
import db from "#db/client";

const playlistsRouter = express.Router();

// Apply authentication to ALL playlist routes
playlistsRouter.use(requireUser);

// GET /playlists - Only get playlists owned by the logged-in user
playlistsRouter.get("/", async (req, res, next) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM playlists WHERE user_id = $1",
      [req.user.id],
    );
    res.status(200).json(rows);
  } catch (error) {
    next(error);
  }
});

// POST /playlists - Set ownership to req.user.id
playlistsRouter.post("/", async (req, res, next) => {
  const { name, description } = req.body;
  try {
    const {
      rows: [playlist],
    } = await db.query(
      "INSERT INTO playlists (name, description, user_id) VALUES ($1, $2, $3) RETURNING *",
      [name, description, req.user.id],
    );
    res.status(201).json(playlist);
  } catch (error) {
    next(error);
  }
});

// Helper middleware to check playlist ownership
async function verifyPlaylistOwner(req, res, next) {
  const { id } = req.params;
  try {
    const {
      rows: [playlist],
    } = await db.query("SELECT * FROM playlists WHERE id = $1", [id]);
    if (!playlist) {
      return res.status(404).send("Playlist not found");
    }
    if (playlist.user_id !== req.user.id) {
      return res.status(403).send("Forbidden: You do not own this playlist");
    }
    req.playlist = playlist;
    next();
  } catch (error) {
    next(error);
  }
}

// GET /playlists/:id
playlistsRouter.get("/:id", verifyPlaylistOwner, async (req, res) => {
  res.status(200).json(req.playlist);
});

// POST /playlists/:id/tracks
playlistsRouter.post(
  "/:id/tracks",
  verifyPlaylistOwner,
  async (req, res, next) => {
    const { trackId } = req.body;
    try {
      await db.query(
        "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2)",
        [req.params.id, trackId],
      );
      res.sendStatus(201);
    } catch (error) {
      next(error);
    }
  },
);

// GET /playlists/:id/tracks
playlistsRouter.get(
  "/:id/tracks",
  verifyPlaylistOwner,
  async (req, res, next) => {
    try {
      const { rows } = await db.query(
        `SELECT tracks.* FROM tracks 
       JOIN playlists_tracks ON tracks.id = playlists_tracks.track_id 
       WHERE playlists_tracks.playlist_id = $1`,
        [req.params.id],
      );
      res.status(200).json(rows);
    } catch (error) {
      next(error);
    }
  },
);

export default playlistsRouter;
