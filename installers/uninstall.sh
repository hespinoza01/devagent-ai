#!/usr/bin/env sh
set -e

BIN_DIR=${HOME}/.local/bin
TARGET="$BIN_DIR/devagent"

if [ -f "$TARGET" ]; then
  rm -f "$TARGET"
  echo "Removed $TARGET"
else
  echo "No install found at $TARGET"
fi
