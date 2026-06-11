#!/bin/bash

# VSAT OLLAMA MODEL VERIFICATION SCRIPT
# Checks if Ollama is running and required models are installed

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

OLLAMA_BASE_URL="${OLLAMA_BASE_URL:-http://localhost:11434}"
CHAT_MODEL="qwen3:8b"
VISION_MODEL="qwen2.5vl:3b"

echo -e "${BLUE}════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   VSAT OLLAMA MODEL VERIFICATION${NC}"
echo -e "${BLUE}════════════════════════════════════════════════${NC}\n"

# Check if Ollama is running
echo -e "${YELLOW}[1/3]${NC} Checking if Ollama is running..."
echo -e "      Base URL: ${OLLAMA_BASE_URL}"

if curl -s "${OLLAMA_BASE_URL}/api/tags" > /dev/null 2>&1; then
  echo -e "      ${GREEN}✓${NC} Ollama is running\n"
else
  echo -e "      ${RED}✗${NC} Ollama is not running"
  echo -e "\n${RED}ERROR: Ollama service not found at ${OLLAMA_BASE_URL}${NC}"
  echo -e "\nTo start Ollama, run:"
  echo -e "  ${YELLOW}ollama serve${NC}\n"
  exit 1
fi

# Get installed models
echo -e "${YELLOW}[2/3]${NC} Fetching installed models..."
INSTALLED=$(curl -s "${OLLAMA_BASE_URL}/api/tags" | grep -o '"name":"[^"]*"' | cut -d'"' -f4 || true)

echo -e "      Installed models:"
echo "$INSTALLED" | while read -r model; do
  echo "        • $model"
done
echo ""

# Check for required models
echo -e "${YELLOW}[3/3]${NC} Verifying required models...\n"

CHAT_FOUND=false
VISION_FOUND=false

echo "$INSTALLED" | while read -r model; do
  if [[ "$model" == *"$CHAT_MODEL"* ]]; then
    CHAT_FOUND=true
  fi
  if [[ "$model" == *"$VISION_MODEL"* ]]; then
    VISION_FOUND=true
  fi
done

# More reliable check
if echo "$INSTALLED" | grep -q "qwen3"; then
  echo -e "      ${GREEN}✓${NC} Chat model (qwen3:8b) found"
else
  echo -e "      ${RED}✗${NC} Chat model (qwen3:8b) ${RED}NOT FOUND${NC}"
  echo -e "         Pull it with: ${YELLOW}ollama pull qwen3:8b${NC}"
fi

if echo "$INSTALLED" | grep -q "qwen2.5vl"; then
  echo -e "      ${GREEN}✓${NC} Vision model (qwen2.5vl:3b) found"
else
  echo -e "      ${RED}✗${NC} Vision model (qwen2.5vl:3b) ${RED}NOT FOUND${NC}"
  echo -e "         Pull it with: ${YELLOW}ollama pull qwen2.5vl:3b${NC}"
fi

echo ""

# Final status
if echo "$INSTALLED" | grep -q "qwen3" && echo "$INSTALLED" | grep -q "qwen2.5vl"; then
  echo -e "${GREEN}════════════════════════════════════════════════${NC}"
  echo -e "${GREEN}✓ ALL MODELS READY${NC}"
  echo -e "${GREEN}════════════════════════════════════════════════${NC}"
  echo -e "\n${GREEN}You can now start the application:${NC}"
  echo -e "  ${YELLOW}npm run dev${NC}\n"
  exit 0
else
  echo -e "${RED}════════════════════════════════════════════════${NC}"
  echo -e "${RED}✗ MISSING REQUIRED MODELS${NC}"
  echo -e "${RED}════════════════════════════════════════════════${NC}"
  echo -e "\n${YELLOW}Quick setup:${NC}\n"
  echo -e "  1. Ensure Ollama is running:"
  echo -e "     ${YELLOW}ollama serve${NC}\n"
  echo -e "  2. In another terminal, pull models:"
  echo -e "     ${YELLOW}ollama pull qwen3:8b${NC}"
  echo -e "     ${YELLOW}ollama pull qwen2.5vl:3b${NC}\n"
  echo -e "  3. Then run the verification again:"
  echo -e "     ${YELLOW}./verify-ollama-models.sh${NC}\n"
  exit 1
fi
