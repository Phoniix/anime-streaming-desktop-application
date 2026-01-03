# Services Directory

This directory contains isolated modules for self-hosted anime streaming services. Each service runs in its own directory and can be managed independently.

## Available Services

### API Services

1. **Kuroji API** (`kuroji-api/`)
   - Port: `3002`
   - Repository: https://github.com/daffineq/kuroji-api
   - Setup: `npm run setup:kuroji` or `.\scripts\setup-kuroji.ps1`

2. **Enime API** (`enime-api/`)
   - Port: `3003`
   - Repository: https://github.com/Enime-Project/api.enime.moe
   - Setup: `npm run setup:enime` or `.\scripts\setup-enime.ps1`

### Media Servers

3. **Seanime** (`seanime/`)
   - Port: `43211`
   - Repository: https://github.com/rahimkhan/seanime
   - Setup: `npm run setup:seanime` or `.\scripts\setup-seanime.ps1`
   - Note: Seanime is a Rust project, requires Rust toolchain

4. **Aiko** (`aiko/`)
   - Port: `3004`
   - Repository: (varies - check setup script)
   - Setup: `npm run setup:aiko` or `.\scripts\setup-aiko.ps1`

## Quick Setup

### Setup All Services

```powershell
# From project root
npm run setup:services
```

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

Or use the PowerShell scripts directly:

```powershell
.\scripts\setup-kuroji.ps1
.\scripts\setup-enime.ps1
.\scripts\setup-seanime.ps1
.\scripts\setup-aiko.ps1
```

## Service Management

Services are automatically started when the Electron app launches (if available). They can also be started manually:

### Manual Start

```powershell
# Start individual services
cd services\kuroji-api
npm start

cd services\enime-api
npm start

# For Seanime (Rust)
cd services\seanime
cargo run --release
```

### Testing Services

Once services are set up and running, you can test them:

```bash
# Test individual services
npm run test:api:kuroji:discovery
npm run test:api:enime:discovery
npm run test:api:seanime:discovery
npm run test:api:aiko:discovery

# Test all services
npm run test:api:comparison
```

## Directory Structure

```
services/
├── kuroji-api/      # Kuroji API service
├── enime-api/       # Enime API service
├── seanime/         # Seanime media server
├── aiko/            # Aiko media server
└── README.md        # This file
```

## Port Configuration

Each service runs on a different port to avoid conflicts:

- **Consumet API**: `3001` (in parent directory)
- **Kuroji API**: `3002`
- **Enime API**: `3003`
- **Aiko**: `3004`
- **Seanime**: `43211`
- **Jellyfin**: `8096` (if installed separately)

## Troubleshooting

### Service Not Starting

1. Check if the service directory exists in `services/`
2. Verify dependencies are installed (`npm install` or `bun install`)
3. Check if the port is already in use
4. Review service-specific logs in the console

### Service Not Found

If a service manager reports "Directory not found":
1. Run the setup script for that service
2. Verify the service was cloned to `services/[service-name]/`
3. Check that `package.json` or `Cargo.toml` exists in the service directory

### Port Conflicts

If a port is already in use:
1. Stop the conflicting service
2. Or update the service's `.env` file to use a different port
3. Update the corresponding manager's port constant

## Notes

- Services are isolated in this directory to keep them separate from the main project
- Each service maintains its own dependencies and configuration
- Services can be updated independently by running `git pull` in their directories
- The Electron app will automatically start available services on launch



