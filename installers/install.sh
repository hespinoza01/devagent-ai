#!/usr/bin/env sh
set -e

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
BIN_DIR=${HOME}/.local/bin
SCRIPT_PATH="${ROOT_DIR}/bin/devagent.js"

mkdir -p "$BIN_DIR"

# Generate wrapper with absolute path to original file (preserves relative imports)
cat > "$BIN_DIR/devagent" << 'WRAPPER'
#!/usr/bin/env sh
WRAPPER

printf 'exec node "%s" "$@"\n' "$SCRIPT_PATH" >> "$BIN_DIR/devagent"

chmod +x "$BIN_DIR/devagent"

echo "Installed devagent launcher at $BIN_DIR/devagent"
echo "Script: $SCRIPT_PATH"
echo "Add to PATH if needed: export PATH=\"$BIN_DIR:\$PATH\""
