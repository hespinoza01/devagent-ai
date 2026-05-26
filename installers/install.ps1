$ErrorActionPreference = "Stop"

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$binDir = Join-Path $HOME ".devagent\bin"
New-Item -ItemType Directory -Force -Path $binDir | Out-Null

$target = Join-Path $binDir "devagent.cmd"
$scriptPath = Join-Path $root "bin\devagent.js"

@"
@echo off
node "$scriptPath" %*
"@ | Set-Content -Path $target -Encoding ASCII

Write-Output "Installed devagent launcher at $target"
Write-Output "Add to PATH: $binDir"
