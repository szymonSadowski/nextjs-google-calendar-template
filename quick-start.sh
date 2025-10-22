#!/bin/bash

# Quick Start Script for Next.js Google Calendar Template
# This script helps you set up the project quickly

echo "🚀 Next.js Google Calendar Template - Quick Start"
echo "================================================="
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local from template..."
    cp .env.local.example .env.local
    echo "✅ .env.local created!"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env.local and add your Google OAuth credentials"
    echo "   See SETUP_GUIDE.md for detailed instructions"
    echo ""
else
    echo "✅ .env.local already exists"
    echo ""
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    if command -v bun &> /dev/null; then
        bun install
    elif command -v pnpm &> /dev/null; then
        pnpm install
    elif command -v yarn &> /dev/null; then
        yarn install
    else
        npm install
    fi
    echo "✅ Dependencies installed!"
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

# Check if Google credentials are set
if grep -q "your_google_client_id_here" .env.local; then
    echo "⚠️  WARNING: You still need to configure your Google OAuth credentials!"
    echo "   1. Go to https://console.cloud.google.com/"
    echo "   2. Create OAuth 2.0 credentials"
    echo "   3. Update .env.local with your credentials"
    echo "   4. See SETUP_GUIDE.md for detailed instructions"
    echo ""
else
    echo "✅ Google credentials appear to be configured"
    echo ""
fi

echo "📚 Next Steps:"
echo "   1. Configure Google OAuth (see SETUP_GUIDE.md)"
echo "   2. Update .env.local with your credentials"
echo "   3. Run: bun dev (or npm run dev)"
echo "   4. Open: http://localhost:3000"
echo ""
echo "📖 Documentation:"
echo "   - README.md - Project overview and features"
echo "   - SETUP_GUIDE.md - Detailed setup instructions"
echo ""
echo "Happy coding! 🎉"