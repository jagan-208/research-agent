#!/bin/bash
echo "Building frontend..."

# Navigate to the frontend directory
cd ../frontend || exit

# Install frontend dependencies
npm install

# Build the frontend
npm run build

# Navigate back to the backend directory
cd ../backend || exit

echo "Frontend build complete!"
