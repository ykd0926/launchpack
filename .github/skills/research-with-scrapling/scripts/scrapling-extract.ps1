param(
    [Parameter(Mandatory = $true)]
    [string]$Url,

    [Parameter(Mandatory = $true)]
    [string]$OutputFile,

    [ValidateSet("get", "fetch", "stealthy-fetch")]
    [string]$Mode = "get",

    [string]$CssSelector = "",

    [switch]$SolveCloudflare
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Get-ScraplingCliPath {
    $command = Get-Command scrapling -ErrorAction SilentlyContinue
    if ($command) {
        return $command.Source
    }

    $userScripts = Join-Path ([Environment]::GetFolderPath("ApplicationData")) "Python\Python311\Scripts\scrapling.exe"
    if (Test-Path $userScripts) {
        return $userScripts
    }

    return $null
}

$scraplingCli = Get-ScraplingCliPath
if (-not $scraplingCli) {
    throw "Scrapling CLI is not installed. Run .github/skills/research-with-scrapling/scripts/install-scrapling.ps1 first."
}

$repoRoot = Split-Path (Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent) -Parent
$resolvedOutput = $OutputFile
if (-not [IO.Path]::IsPathRooted($resolvedOutput)) {
    $resolvedOutput = Join-Path $repoRoot $resolvedOutput
}

$outputDir = Split-Path $resolvedOutput -Parent
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

$arguments = @("extract", $Mode, $Url, $resolvedOutput)
if (-not [string]::IsNullOrWhiteSpace($CssSelector)) {
    $arguments += @("--css-selector", $CssSelector)
}
if ($SolveCloudflare) {
    $arguments += "--solve-cloudflare"
}

& $scraplingCli @arguments
exit $LASTEXITCODE