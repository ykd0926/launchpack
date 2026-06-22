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

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    throw "Python is required to install Scrapling."
}

python -m pip install "scrapling[all]"
if ($LASTEXITCODE -ne 0) {
    throw "Failed to install Scrapling Python package."
}

$scraplingCli = Get-ScraplingCliPath
if (-not $scraplingCli) {
    throw "Scrapling CLI was installed but could not be located. Ensure the Python user Scripts directory is available."
}

& $scraplingCli install
if ($LASTEXITCODE -ne 0) {
    throw "Failed to install Scrapling browser dependencies."
}

Write-Output "Scrapling installation completed."