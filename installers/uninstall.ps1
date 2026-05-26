$ErrorActionPreference = "Stop"

$binDir = Join-Path $HOME ".devagent\bin"
$target = Join-Path $binDir "devagent.cmd"

if (Test-Path $target) {
  Remove-Item -Force $target
  Write-Output "Removed $target"
} else {
  Write-Output "No install found at $target"
}
