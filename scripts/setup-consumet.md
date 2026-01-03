# Consumet API Self-Hosting Setup Guide

## Overview

This guide will help you set up Consumet API locally for testing anime streaming functionality.

## Prerequisites

- Node.js (v18 or higher recommended)
- Git
- npm or yarn

## Setup Steps

### 1. Clone Consumet Repository

```bash
cd ..
git clone https://github.com/consumet/api.consumet.org.git consumet-api
cd consumet-api
```

**OR** if the repository structure is different:

```bash
cd ..
git clone https://github.com/consumet/consumet.git consumet-api
cd consumet-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment (if needed)

Check if there's a `.env.example` file:

```bash
# If .env.example exists, copy it
cp .env.example .env

# Edit .env with your preferred settings (usually defaults are fine)
```

### 4. Build the Application

```bash
npm run build
```

### 5. Start the Server

```bash
npm start
```

Or for development mode:

```bash
npm run dev
```

### 6. Verify It's Running

The API should be available at:
- `http://localhost:3000` (or port specified in config)

Test with:
```bash
curl http://localhost:3000/
```

## Testing Endpoints

Once running, test these endpoints:

### Anime Endpoints (GogoAnime provider)

1. **Search Anime:**
   ```
   GET http://localhost:3000/anime/gogoanime/Naruto
   ```

2. **Get Anime Info:**
   ```
   GET http://localhost:3000/anime/gogoanime/info/{animeId}
   ```

3. **Get Episodes:**
   ```
   GET http://localhost:3000/anime/gogoanime/episodes/{animeId}
   ```

4. **Get Streaming Links:**
   ```
   GET http://localhost:3000/anime/gogoanime/watch/{episodeId}
   ```

## Integration with Our App

Once Consumet is running, we'll need to:

1. Update `StreamingService.ts` to use `http://localhost:3000` instead of Cinetaro
2. Map AniList IDs to GogoAnime IDs (may require title matching)
3. Update `EpisodeService.ts` to fetch episodes from Consumet
4. Test the integration

## Troubleshooting

### Port Already in Use
If port 3000 is already in use (by Vite dev server), change Consumet's port in `.env`:
```
PORT=3001
```

### Build Errors
- Ensure Node.js version is compatible (v18+)
- Try deleting `node_modules` and reinstalling:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

### API Not Responding
- Check if the server is actually running
- Check console for error messages
- Verify the port in `.env` matches what you're accessing

## Next Steps

After setup:
1. Run test scripts to verify functionality
2. Test with real anime titles
3. Integrate with our app
4. Consider deploying to free cloud hosting for always-on access

