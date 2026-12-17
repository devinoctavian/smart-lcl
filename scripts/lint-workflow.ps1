<#
.SYNOPSIS
    Cross-platform workflow integrity linter for Smart LCL (Windows PowerShell 5.1 & pwsh 7+).
.DESCRIPTION
    Validates AGENTS.md size limit, immutable raw/ archive, Material 3 + Flexport Latitude
    design tokens JSON, .agents/skills YAML frontmatter, and relative Markdown links in wiki/ and specs/.
#>

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Results = @()
$HasFailure = $false

function Add-CheckResult {
    param(
        [string]$Check,
        [bool]$Passed,
        [string]$Details
    )
    $script:Results += [PSCustomObject]@{
        Check   = $Check
        Status  = if ($Passed) { 'PASS' } else { 'FAIL' }
        Details = $Details
    }
    if (-not $Passed) {
        $script:HasFailure = $true
    }
}

# 1. AGENTS.md existence & < 24,000 byte limit
$AgentsPath = [System.IO.Path]::Combine($RepoRoot, 'AGENTS.md')
if (Test-Path -LiteralPath $AgentsPath) {
    $AgentsBytes = (Get-Item -LiteralPath $AgentsPath).Length
    $Ok = $AgentsBytes -lt 24000
    Add-CheckResult -Check 'AGENTS.md Size Limit' -Passed $Ok -Details "$AgentsBytes / 24000 bytes"
} else {
    Add-CheckResult -Check 'AGENTS.md Size Limit' -Passed $false -Details 'AGENTS.md not found'
}

# 2. Immutable raw/ archive files
$RawFiles = @(
    'README.md',
    'sprint-2-users-storyboards-interfaces.pdf',
    'prototype-bright-ayu-v1.html'
)
$MissingRaw = @()
foreach ($rf in $RawFiles) {
    $p = [System.IO.Path]::Combine($RepoRoot, 'raw', $rf)
    if (-not (Test-Path -LiteralPath $p)) {
        $MissingRaw += $rf
    }
}
if ($MissingRaw.Count -eq 0) {
    Add-CheckResult -Check 'Raw Archive Integrity' -Passed $true -Details "$($RawFiles.Count) baseline files present"
} else {
    Add-CheckResult -Check 'Raw Archive Integrity' -Passed $false -Details ("Missing: " + ($MissingRaw -join ', '))
}

# 3. Design tokens JSON schema check
$TokensPath = [System.IO.Path]::Combine($RepoRoot, 'design-tokens', 'tokens.json')
if (Test-Path -LiteralPath $TokensPath) {
    try {
        $Tokens = Get-Content -LiteralPath $TokensPath -Raw | ConvertFrom-Json
        $MissingKeys = @()
        foreach ($k in @('meta', 'reference', 'system', 'latitude')) {
            if ($null -eq $Tokens.$k) { $MissingKeys += $k }
        }
        if ($null -eq $Tokens.system -or $null -eq $Tokens.system.color -or $null -eq $Tokens.system.color.light -or $null -eq $Tokens.system.color.dark) {
            $MissingKeys += 'system.color.(light|dark)'
        }
        if ($MissingKeys.Count -eq 0) {
            Add-CheckResult -Check 'Design Tokens JSON' -Passed $true -Details 'Valid JSON with M3 light/dark + Latitude tokens'
        } else {
            Add-CheckResult -Check 'Design Tokens JSON' -Passed $false -Details ("Missing keys: " + ($MissingKeys -join ', '))
        }
    } catch {
        Add-CheckResult -Check 'Design Tokens JSON' -Passed $false -Details $_.Exception.Message
    }
} else {
    Add-CheckResult -Check 'Design Tokens JSON' -Passed $false -Details 'design-tokens/tokens.json not found'
}

# 4. Skills frontmatter check
$SkillsRoot = [System.IO.Path]::Combine($RepoRoot, '.agents', 'skills')
if (Test-Path -LiteralPath $SkillsRoot) {
    $SkillDirs = Get-ChildItem -LiteralPath $SkillsRoot -Directory
    $SkillErrors = @()
    foreach ($dir in $SkillDirs) {
        $SkillMd = [System.IO.Path]::Combine($dir.FullName, 'SKILL.md')
        if (-not (Test-Path -LiteralPath $SkillMd)) {
            $SkillErrors += "$($dir.Name): missing SKILL.md"
            continue
        }
        $Content = Get-Content -LiteralPath $SkillMd -Raw
        $FrontmatterMatch = [regex]::Match($Content, '(?ms)^---\r?\n(.*?)\r?\n---')
        if (-not $FrontmatterMatch.Success) {
            $SkillErrors += "$($dir.Name): missing YAML frontmatter"
            continue
        }
        $Fm = $FrontmatterMatch.Groups[1].Value
        $NameMatch = [regex]::Match($Fm, '(?m)^name:\s*(.+?)\s*$')
        if (-not $NameMatch.Success -or $NameMatch.Groups[1].Value.Trim() -ne $dir.Name) {
            $SkillErrors += "$($dir.Name): frontmatter name mismatch"
        }
        if ($Fm -notmatch '(?m)^description:\s*\S+') {
            $SkillErrors += "$($dir.Name): empty or missing description"
        }
    }
    if ($SkillErrors.Count -eq 0) {
        Add-CheckResult -Check 'Workspace Skills' -Passed $true -Details "$($SkillDirs.Count) skills validated"
    } else {
        Add-CheckResult -Check 'Workspace Skills' -Passed $false -Details ($SkillErrors -join '; ')
    }
} else {
    Add-CheckResult -Check 'Workspace Skills' -Passed $false -Details '.agents/skills directory not found'
}

# 5. Relative Markdown link integrity in wiki/ and specs/
$BrokenLinks = @()
$CheckedLinks = 0
foreach ($folder in @('wiki', 'specs')) {
    $FolderPath = [System.IO.Path]::Combine($RepoRoot, $folder)
    if (-not (Test-Path -LiteralPath $FolderPath)) { continue }
    $MdFiles = Get-ChildItem -LiteralPath $FolderPath -Recurse -Filter '*.md'
    foreach ($file in $MdFiles) {
        $Content = Get-Content -LiteralPath $file.FullName -Raw
        $LinkMatches = [regex]::Matches($Content, '\[[^\]]+\]\(([^)#\s]+)(#[^)\s]*)?\)')
        foreach ($m in $LinkMatches) {
            $Target = $m.Groups[1].Value
            if ($Target -match '^(https?://|mailto:)') { continue }
            $CheckedLinks++
            $Normalized = $Target.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $Resolved = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($file.DirectoryName, $Normalized))
            if (-not (Test-Path -LiteralPath $Resolved)) {
                $RelFile = $file.FullName.Substring($RepoRoot.Length + 1)
                $BrokenLinks += "$RelFile -> $Target"
            }
        }
    }
}
if ($BrokenLinks.Count -eq 0) {
    Add-CheckResult -Check 'Wiki & Specs Links' -Passed $true -Details "$CheckedLinks relative links verified"
} else {
    Add-CheckResult -Check 'Wiki & Specs Links' -Passed $false -Details ("Broken: " + ($BrokenLinks -join '; '))
}

$Results | Format-Table -AutoSize

if ($HasFailure) {
    Write-Error 'Smart LCL workflow lint failed.'
    exit 1
}

Write-Output 'Smart LCL workflow lint passed.'
exit 0
