#!/bin/bash

# Exit immediately if any command fails
set -e

echo "🚀 Starting  CMS deployment..."

# Load NVM for non-interactive session
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm use 22 > /dev/null

echo "🔎 Node: $(which node) - $(node -v)"
echo "🔎 NPM: $(which npm) - $(npm -v)"

# 1. Navigate to the NextJS project directory
cd /opt/main/.galloptech.net
echo "📁 Current directory: $(pwd)"

# 2. Git update
echo "🔄 Pulling latest code..."
git reset --hard
git clean -fd -e deploy.sh
git fetch origin
git checkout develop
git pull origin develop

# 3. Confirm latest commit
echo "  Latest commit pulled:"
git log -1 --oneline

# 4. Install dependencies
echo "📦 Installing dependencies..."
npm install

# 5. Build the NextJS app
echo "🏗️ Building the NextJS application..."
npm run build

# 6 Run database migrations
echo "📂 Running migrations..."
npm run migrate:dev

# 7 Run database seeders
echo "🌱 Running seeders..."
npm run seed:dev

# 8. Deploy to Nginx folder or your web root
TARGET_DIR="/var/www/.galloptech.net"
sudo rm -rf $TARGET_DIR/*
sudo cp -r .next public package.json next.config.ts .env $TARGET_DIR/

# 9. Restart with PM2
APP_NAME=".galloptech.net"

cd $TARGET_DIR;
npm install --legacy-peer-deps

echo "♻️ Restarting app with PM2..."
if pm2 list | grep -q "$APP_NAME"; then
  echo "✅ App is running — restarting..."
  pm2 restart "$APP_NAME"
else
  echo "🔰 App not running — starting..."
  PORT=3009 pm2 start npm --name "$APP_NAME" -- start
fi

# 10. Reload Nginx only if configuration changed
echo "🔁 Reloading Nginx..."
# Uncomment the following line only if Nginx config has been updated
# sudo nginx -s reload

echo "✅ Application deployment completed successfully!"