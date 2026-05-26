#!/usr/bin/env sh
set -e

dotnet format --verify-no-changes
dotnet test --filter "Category!=Integration"
