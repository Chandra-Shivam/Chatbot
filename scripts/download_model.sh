#!/bin/bash
set -e
echo "📥 Downloading AI Model"
echo "======================"

# Default to Ollama (for dev)
PROVIDER=${1:-ollama}

if [ "$PROVIDER" = "ollama" ]; then
    echo "Pulling Mistral via Ollama..."
    docker exec chatassist-ai-dev ollama pull mistral
    echo "✅ Model ready (Ollama)"
else
    echo "For vLLM, the model will download automatically on first start."
    echo "Ensure HUGGING_FACE_HUB_TOKEN is set in .env for gated models."
fi
