# Services Setup Guide

This guide explains how to set up isolated modules for self-hosted anime streaming services.

## Overview

All self-hosted services are now organized in the `services/` directory, keeping them isolated from the main project. Each service can be set up independently and will be automatically started by the Electron app when available.

## Available Services

### API Services

1. **Kuroji API** - Port `3002`
   - Repository: https://github.com/daffineq/kuroji-api
   - Language: TypeScript/Node.js (may use Bun)

2. **Enime API** - Port `3003`
   - Repository: https://github.com/Enime-Project/api.enime.moe
   - Language: TypeScript/Node.js

### Media Servers

3. **Seanime** - Port `43211`
   - Repository: https://github.com/rahimkhan/seanime
   - Language: Rust
   - Note: Requires Rust toolchain to build

4. **Aiko** - Port `3004`
   - Repository: (varies - check setup script)
   - Language: Node.js/TypeScript

## Quick Start

### Setup All Services at Once

```powershell
npm run setup:services
```

This will set up all services sequentially.

### Setup Individual Services

```powershell
# Setup Kuroji API
npm run setup:kuroji

# Setup Enime API
npm run setup:enime

# Setup Seanime
npm run setup:seanime

# Setup Aiko
npm run setup:aiko
```

Or use PowerShell scripts directly:

```powershell
.\scripts\setup-kuroji.ps1
.\scripts\setup-enime.ps1
.\scripts\setup-seanime.ps1
.\scripts\setup-aiko.ps1
```

## What the Setup Scripts Do

Each setup script:

1. **Creates the `services/` directory** if it doesn't exist
2. **Clones the service repository** from GitHub
3. **Installs dependencies** (npm, bun, or cargo depending on the service)
4. **Sets up configuration files** (`.env` from `.env.example` if available)
5. **Provides instructions** for starting the service

## Directory Structure

After setup, your project will have:

```
anime-streaming-desktop-app/
├── services/
│   ├── kuroji-api/      # Kuroji API service
│   ├── enime-api/       # Enime API service
│   ├── seanime/         # Seanime media server
│   ├── aiko/            # Aiko media server
│   └── README.md        # Services documentation
├── scripts/
│   ├── setup-kuroji.ps1
│   ├── setup-enime.ps1
│   ├── setup-seanime.ps1
│   └── setup-aiko.ps1
└── electron/utils/
    ├── kurojiManager.ts
    ├── enimeManager.ts
    ├── seanimeManager.ts
    └── aikoManager.ts
```

## Service Management

### Automatic Startup

Services are automatically started when the Electron app launches (if they're available). The app checks for each service and starts it as a child process.

### Manual Startup

You can also start services manually for testing:

```powershell
# Start Kuroji API
cd services\kuroji-api
npm start
# or
bun start:dev

# Start Enime API
cd services\enime-api
npm start
# or
bun start:dev

# Start Seanime (Rust)
cd services\seanime
cargo run --release

# Start Aiko
cd services\aiko
npm start
# or
bun start:dev
```

### Port Configuration

Each service runs on a dedicated port:

- **Consumet API**: `3001` (in parent directory `../consumet-api`)
- **Kuroji API**: `3002`
- **Enime API**: `3003`
- **Aiko**: `3004`
- **Seanime**: `43211`
- **Jellyfin**: `8096` (if installed separately)

To change a port, edit the service's `.env` file and update the corresponding manager's port constant in `electron/utils/[service]Manager.ts`.

## Testing Services

Once services are set up and running, test them:

```bash
# Test individual services
npm run test:api:kuroji:discovery
npm run test:api:enime:discovery
npm run test:api:seanime:discovery
npm run test:api:aiko:discovery

# Test all services with comparison
npm run test:api:comparison
```

## Troubleshooting

### Service Not Found

**Problem**: Manager reports "Directory not found"

**Solution**:
1. Run the setup script: `npm run setup:[service]`
2. Verify the service exists in `services/[service-name]/`
3. Check that `package.json` or `Cargo.toml` exists

### Service Won't Start

**Problem**: Service process starts but server doesn't respond

**Solutions**:
1. Check if the port is already in use
2. Verify dependencies are installed (`npm install` or `bun install`)
3. Check service logs in the console
4. Review the service's `.env` configuration

### Port Conflicts

**Problem**: Port already in use

**Solutions**:
1. Stop the conflicting service
2. Update the service's `.env` file to use a different port
3. Update the manager's port constant in `electron/utils/[service]Manager.ts`

### Seanime Build Issues

**Problem**: Seanime won't build (Rust project)

**Solutions**:
1. Install Rust: https://rustup.rs/
2. Or use pre-built binaries from: https://github.com/rahimkhan/seanime/releases
3. Update `seanimeManager.ts` to point to the binary location

### Dependencies Fail to Install

**Problem**: `npm install` or `bun install` fails

**Solutions**:
1. Check Node.js version (should be 18+)
2. For Bun services, ensure Bun is installed: `npm install -g bun`
3. Clear cache: `npm cache clean --force`
4. Try deleting `node_modules` and reinstalling

## Updating Services

To update a service to the latest version:

```powershell
cd services\[service-name]
git pull
npm install  # or bun install
```

## Removing Services

To remove a service:

```powershell
# From project root
Remove-Item -Recurse -Force services\[service-name]
```

The service manager will automatically detect it's missing and skip starting it.

## Notes

- Services are isolated in `services/` to keep them separate from the main project
- Each service maintains its own dependencies and configuration
- Services can be updated independently
- The Electron app gracefully handles missing services (won't crash if a service isn't set up)
- All services are added to `.gitignore` (except `services/README.md`)

## Next Steps

1. **Set up services**: Run `npm run setup:services` or individual setup scripts
2. **Start the Electron app**: Services will auto-start if available
3. **Run tests**: Use `npm run test:api:comparison` to test all services
4. **Review results**: Check test outputs to see which services are working

For more details, see `services/README.md`.



