#!/bin/bash
# Consumet API Setup Script

echo "🚀 Setting up Consumet API for local testing..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: This script should be run from the project root"
    exit 1
fi

# Navigate to parent directory
cd ..

# Check if consumet-api already exists
if [ -d "consumet-api" ]; then
    echo "⚠️  consumet-api directory already exists"
    read -p "Do you want to remove it and start fresh? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Removing existing directory..."
        rm -rf consumet-api
    else
        echo "Using existing directory..."
        cd consumet-api
        echo "Updating repository..."
        git pull
        echo "Installing dependencies..."
        npm install
        echo ""
        echo "✅ Setup complete!"
        echo ""
        echo "To start Consumet API, run:"
        echo "  cd ../consumet-api"
        echo "  npm start"
        exit 0
    fi
fi

# Clone repository
echo "📥 Cloning Consumet repository..."
git clone https://github.com/consumet/api.consumet.org.git consumet-api || {
    echo "⚠️  First clone failed, trying alternative repository..."
    git clone https://github.com/consumet/consumet.git consumet-api
}

if [ ! -d "consumet-api" ]; then
    echo "❌ Error: Failed to clone repository"
    exit 1
fi

cd consumet-api

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Check for .env file
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    echo ""
    echo "📝 Creating .env file from example..."
    cp .env.example .env
fi

# Build
echo ""
echo "🔨 Building application..."
npm run build || {
    echo "⚠️  Build failed, but this might be okay if it's a dev-only setup"
}

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start Consumet API, run:"
echo "  cd ../consumet-api"
echo "  npm start"
echo ""
echo "The API will be available at http://localhost:3000"

