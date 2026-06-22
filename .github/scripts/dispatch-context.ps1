param(
    [string]$EventName = "",
    [string]$Prompt = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Read-JsonFile {
    param([string]$Path)

    $text = [IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8)
    return $text | ConvertFrom-Json
}

function Get-PropertyValue {
    param(
        [object]$Node,
        [string]$Name
    )

    if ($null -eq $Node) {
        return $null
    }

    $property = $Node.PSObject.Properties[$Name]
    if ($null -ne $property) {
        return $property.Value
    }

    return $null
}

function Find-StringValue {
    param([object]$Node)

    if ($null -eq $Node) {
        return $null
    }

    if ($Node -is [string]) {
        if ([string]::IsNullOrWhiteSpace($Node)) {
            return $null
        }

        return $Node
    }

    if ($Node -is [System.Collections.IEnumerable] -and -not ($Node -is [string])) {
        foreach ($item in $Node) {
            $value = Find-StringValue -Node $item
            if ($value) {
                return $value
            }
        }

        return $null
    }

    foreach ($name in @("prompt", "userPrompt", "text", "message", "content", "input")) {
        $candidate = Get-PropertyValue -Node $Node -Name $name
        $value = Find-StringValue -Node $candidate
        if ($value) {
            return $value
        }
    }

    foreach ($property in $Node.PSObject.Properties) {
        $value = Find-StringValue -Node $property.Value
        if ($value) {
            return $value
        }
    }

    return $null
}

function Get-NormalizedText {
    param([string]$Value)

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return ""
    }

    return $Value.ToLowerInvariant()
}

function Get-Score {
    param(
        [string]$Text,
        [object[]]$Keywords
    )

    $score = 0
    foreach ($keyword in $Keywords) {
        $normalizedKeyword = Get-NormalizedText -Value ([string]$keyword)
        if ($normalizedKeyword -and $Text.Contains($normalizedKeyword)) {
            $score += 1
        }
    }

    return $score
}

function Join-Items {
    param([object[]]$Items)

    if ($null -eq $Items -or $Items.Count -eq 0) {
        return "none"
    }

    return (($Items | ForEach-Object { [string]$_ }) -join ", ")
}

function Write-HookResponse {
    param(
        [string]$Message,
        [string]$HookEventName
    )

    $response = @{
        continue = $true
        systemMessage = $Message
    }

    if (-not [string]::IsNullOrWhiteSpace($HookEventName)) {
        $response.hookSpecificOutput = @{
            hookEventName = $HookEventName
        }
    }

    $response | ConvertTo-Json -Depth 10
}

try {
    $repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
    $routerPath = Join-Path $repoRoot ".github\state\router.json"
    $workstreamsPath = Join-Path $repoRoot ".github\state\workstreams.json"

    $router = Read-JsonFile -Path $routerPath
    $state = Read-JsonFile -Path $workstreamsPath

    if ([string]::IsNullOrWhiteSpace($Prompt) -and $EventName -ne "SessionStart" -and [Console]::IsInputRedirected) {
        $stdinText = [Console]::In.ReadToEnd()
        if (-not [string]::IsNullOrWhiteSpace($stdinText)) {
            try {
                $payload = $stdinText | ConvertFrom-Json -Depth 50
                $Prompt = Find-StringValue -Node $payload
            }
            catch {
                $Prompt = $stdinText
            }
        }
    }

    if ($EventName -eq "SessionStart") {
        $active = @($state.activeWorkstreams | Where-Object { $_.status -eq "active" } | ForEach-Object { $_.id })
        $message = @(
            "Harness bootstrap:",
            "- Read first: " + (Join-Items -Items $router.defaultDocuments),
            "- Current focus: " + [string]$state.currentFocus,
            "- Active workstreams: " + (Join-Items -Items $active),
            "- Memory handoff: .github/state/memory/session-handoff.md",
            "- Auto-route each user request through .github/state/router.json before acting."
        ) -join [Environment]::NewLine

        Write-HookResponse -Message $message -HookEventName $EventName
        exit 0
    }

    $normalizedPrompt = Get-NormalizedText -Value $Prompt
    $bestMatch = $null
    $bestScore = -1
    $matchedStreams = @()

    foreach ($stream in $router.workstreams) {
        $score = Get-Score -Text $normalizedPrompt -Keywords @($stream.keywords)
        if ($score -gt 0) {
            $matchedStreams += $stream
        }

        if ($score -gt $bestScore) {
            $bestScore = $score
            $bestMatch = $stream
        }
    }

    if ($null -eq $bestMatch -or $bestScore -lt 1) {
        $bestMatch = @($router.workstreams | Where-Object { $_.id -eq "truth-model" })[0]
        $matchedStreams = @($bestMatch)
    }

    $crossFunctional = $false
    foreach ($trigger in $router.crossFunctionalTriggers) {
        $normalizedTrigger = Get-NormalizedText -Value ([string]$trigger)
        if ($normalizedTrigger -and $normalizedPrompt.Contains($normalizedTrigger)) {
            $crossFunctional = $true
            break
        }
    }

    $supportAgents = @()
    $supportAgents += @($bestMatch.supportAgents)

    if ($crossFunctional -or $matchedStreams.Count -gt 1) {
        foreach ($stream in $matchedStreams) {
            if ($stream.primaryAgent -ne $bestMatch.primaryAgent) {
                $supportAgents += [string]$stream.primaryAgent
            }
        }
    }

    $supportAgents = @($supportAgents | Select-Object -Unique)

    $message = @(
        "Auto-routing hint:",
        "- Primary workstream: " + [string]$bestMatch.label + " (" + [string]$bestMatch.id + ")",
        "- Primary agent: " + [string]$bestMatch.primaryAgent,
        "- Supporting agents: " + (Join-Items -Items $supportAgents),
        "- Read first: " + (Join-Items -Items @($bestMatch.readFirst)),
        "- Update memory: " + (Join-Items -Items @($bestMatch.memoryFiles)),
        "- Deliverables: " + (Join-Items -Items @($bestMatch.deliverables)),
        "- Current focus: " + [string]$state.currentFocus
    ) -join [Environment]::NewLine

    Write-HookResponse -Message $message -HookEventName $EventName
}
catch {
    $fallback = @{
        continue = $true
        systemMessage = "Harness routing fallback: read AGENTS.md, .github/state/router.json, and .github/state/memory/session-handoff.md before acting."
    }

    $fallback | ConvertTo-Json -Depth 5
}