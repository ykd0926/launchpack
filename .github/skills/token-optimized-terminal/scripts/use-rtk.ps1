param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$Command
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not $Command -or $Command.Count -eq 0) {
    throw "Provide the command to run, for example: .github/skills/token-optimized-terminal/scripts/use-rtk.ps1 git status"
}

$rtk = Get-Command rtk -ErrorAction SilentlyContinue
if ($rtk) {
    & $rtk.Source @Command
    exit $LASTEXITCODE
}

& $Command[0] @($Command | Select-Object -Skip 1)
exit $LASTEXITCODE