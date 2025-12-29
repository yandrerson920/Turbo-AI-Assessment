#!/bin/bash

# Test runner script for Turbo Notes App
# This script runs both backend and frontend tests with coverage

set -e

echo "=============================================="
echo "  TURBO NOTES APP - TEST SUITE"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo ""
echo "=============================================="
echo "  BACKEND TESTS (Django)"
echo "=============================================="

cd "$SCRIPT_DIR/backend"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Install test dependencies
pip install -q pytest pytest-django pytest-cov coverage 2>/dev/null || true

echo ""
echo -e "${YELLOW}Running Django tests...${NC}"
echo ""

# Run Django tests with coverage
python manage.py test --verbosity=2

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ Backend tests passed!${NC}"
else
    echo ""
    echo -e "${RED}✗ Backend tests failed!${NC}"
    exit 1
fi

echo ""
echo "=============================================="
echo "  FRONTEND TESTS (Next.js/React)"
echo "=============================================="

cd "$SCRIPT_DIR/frontend"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

echo ""
echo -e "${YELLOW}Running Jest tests with coverage...${NC}"
echo ""

# Run Jest tests with coverage
npm run test:coverage

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ Frontend tests passed!${NC}"
else
    echo ""
    echo -e "${RED}✗ Frontend tests failed!${NC}"
    exit 1
fi

echo ""
echo "=============================================="
echo -e "${GREEN}  ALL TESTS PASSED!${NC}"
echo "=============================================="


