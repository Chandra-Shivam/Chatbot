#!/bin/bash
set -e
echo "🚀 ChatAssistance Setup"
echo "======================"

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "Docker is required. Install from https://docker.com"; exit 1; }
command -v docker compose >/dev/null 2>&1 || { echo "Docker Compose v2 is required."; exit 1; }

# Create .env if not exists
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env from template"
else
    echo "⏭️  .env already exists"
fi

# Start services
echo "Starting services..."
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Wait for DB
echo "Waiting for database..."
sleep 5

# Run migrations
echo "Running database migrations..."
docker compose exec -T backend alembic upgrade head

# Seed tone profiles
echo "Seeding default tone profiles..."
docker compose exec -T backend python -m scripts.seed_tones

echo ""
echo "✅ Setup complete!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
