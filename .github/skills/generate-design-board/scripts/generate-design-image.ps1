param(
    [Parameter(Mandatory = $true)]
    [string]$Prompt,

    [Parameter(Mandatory = $true)]
    [string]$OutputFile,

    [string]$Model = "gpt-image-2",
    [string]$Size = "1536x1024",
    [string]$Quality = "high"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not (Get-Command curl.exe -ErrorAction SilentlyContinue)) {
    throw "curl.exe is required for image generation."
}

if (-not $env:OPENAI_API_KEY) {
    throw "OPENAI_API_KEY is not set."
}

if (-not $env:OPENAI_IMAGE_PROXY_URL) {
    throw "OPENAI_IMAGE_PROXY_URL is not set."
}

$repoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$resolvedOutput = $OutputFile
if (-not [IO.Path]::IsPathRooted($resolvedOutput)) {
    $resolvedOutput = Join-Path $repoRoot $resolvedOutput
}

$outputDir = Split-Path $resolvedOutput -Parent
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

$body = @{
    model = $Model
    prompt = $Prompt
    size = $Size
    quality = $Quality
} | ConvertTo-Json -Depth 10

$requestFile = [IO.Path]::ChangeExtension([IO.Path]::GetTempFileName(), ".json")

try {
    [IO.File]::WriteAllText($requestFile, $body, [Text.Encoding]::UTF8)

    $responseText = & curl.exe -x $env:OPENAI_IMAGE_PROXY_URL -sS "https://api.openai.com/v1/images/generations" -H "Authorization: Bearer $($env:OPENAI_API_KEY)" -H "Content-Type: application/json" --data-binary "@$requestFile"
    if ($LASTEXITCODE -ne 0) {
        throw "The image generation request failed."
    }

    $response = $responseText | ConvertFrom-Json -Depth 20
    if (-not $response.data -or -not $response.data[0].b64_json) {
        throw "No base64 image payload was returned."
    }

    $bytes = [Convert]::FromBase64String([string]$response.data[0].b64_json)
    [IO.File]::WriteAllBytes($resolvedOutput, $bytes)

    Write-Output $resolvedOutput
}
finally {
    if (Test-Path $requestFile) {
        Remove-Item $requestFile -Force
    }
}