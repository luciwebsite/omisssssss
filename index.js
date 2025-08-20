const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DISCORD_ID = "695299002383728800"; // your Discord ID

// Serve all static files (HTML, MP4, images, CSS, JS)
app.use(express.static(path.join(__dirname, 'frontend')));

// Redirect root to omi.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'omi.html'));
});

// Enable JSON parsing
app.use(express.json());

// CORS headers for API requests
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

// Discord profile API endpoint
app.get('/profile', async (req, res) => {
  try {
    const response = await axios.get(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
    const data = response.data.data;

    // Basic info
    const avatar = data.discord_user.avatar
      ? `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${data.discord_user.avatar}.png`
      : 'https://cdn.discordapp.com/embed/avatars/0.png';
    const username = data.discord_user.username; // just username
    const status = data.discord_status; // online, idle, dnd, offline

    // First activity if exists
    let activity = null;
    if (data.activities && data.activities.length > 0) {
      const act = data.activities[0];
      activity = {
        name: act.name,
        type: act.type,
        details: act.details ?? act.state ?? "",
        state: act.state ?? "",
        emoji: act.emoji ?? null,
        image: act.assets?.large_image
          ? `https://cdn.discordapp.com/app-assets/${act.application_id}/${act.assets.large_image}.png`
          : null
      };
    }

    res.json({ avatar, username, status, activity });
  } catch (err) {
    console.error(err);
    res.json({
      avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
      username: 'unknown',
      status: 'offline',
      activity: null
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Express server running on port ${PORT}`);
});
