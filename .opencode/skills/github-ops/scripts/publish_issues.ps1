param(
    [switch]$DryRun = $false,
    [switch]$Update = $false  # If set, update existing issues instead of skipping
)

# Bulk Issue Sync Script (with duplicate prevention)
# Supports TWO formats:
#   1. Markdown headers: ## Title / ## Labels
#   2. YAML frontmatter: ---\ntitle: ...\nlabels: ...\n---
#
# - Default: Skip if issue with same title exists
# - With -Update: Update existing issue body instead

$issueFiles = Get-ChildItem "docs/issues/*.md" -ErrorAction SilentlyContinue

if ($issueFiles.Count -eq 0) {
    Write-Host "No issue files found in docs/issues/" -ForegroundColor Yellow
    exit 0
}

# Cache existing issues (fetch once)
Write-Host "Fetching existing issues..." -ForegroundColor Gray
$existingIssues = gh issue list --state all --limit 100 --json number,title | ConvertFrom-Json
$issueTitleMap = @{}
foreach ($issue in $existingIssues) {
    $issueTitleMap[$issue.title] = $issue.number
}
Write-Host "Found $($existingIssues.Count) existing issues" -ForegroundColor Gray
Write-Host ""

function Ensure-Label {
    param($LabelName)
    if (-not $DryRun) {
        $ErrorActionPreference = "SilentlyContinue"
        gh label create "$LabelName" --color "0e8a16" 2>$null
        $ErrorActionPreference = "Continue"
    }
}

function Parse-YamlFrontmatter {
    param($Content)
    
    $result = @{ title = $null; labels = @() }
    
    # Check for YAML frontmatter (starts with ---)
    if ($Content -match '^---\s*[\r\n]+([\s\S]*?)[\r\n]+---') {
        $yaml = $matches[1]
        
        # Parse title
        if ($yaml -match 'title:\s*["\u0027]?([^"\u0027\r\n]+)["\u0027]?') {
            $result.title = $matches[1].Trim()
        }
        
        # Parse labels (comma-separated)
        if ($yaml -match 'labels:\s*([^\r\n]+)') {
            $rawLabels = $matches[1].Trim()
            $result.labels = ($rawLabels -split ',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }
        }
    }
    
    return $result
}

function Parse-MarkdownHeaders {
    param($Content)
    
    $result = @{ title = $null; labels = @() }
    
    # Parse Title from ## Title header
    if ($Content -match '## Title\s*[\r\n]+(.+)') {
        $result.title = $matches[1].Trim()
    }
    
    # Parse Labels from ## Labels header
    if ($Content -match '## Labels\s*[\r\n]+(.+)') {
        $rawLabels = $matches[1]
        $cleanedLabels = $rawLabels -replace '`', '' -replace '\s', ''
        $result.labels = ($cleanedLabels -split ',') | Where-Object { $_ -ne '' }
    }
    
    return $result
}

foreach ($file in $issueFiles) {
    $content = Get-Content $file.FullName -Raw
    
    # Try YAML frontmatter first, then fall back to markdown headers
    $parsed = Parse-YamlFrontmatter -Content $content
    
    if (-not $parsed.title) {
        $parsed = Parse-MarkdownHeaders -Content $content
    }
    
    $title = $parsed.title
    $labelArray = $parsed.labels
    
    if (-not $title) {
        Write-Warning "Could not find title for $($file.Name) - skipping"
        continue
    }

    Write-Host "Processing: $($file.Name)" -ForegroundColor Cyan
    Write-Host "  Title: $title"
    Write-Host "  Labels: $($labelArray -join ', ')"

    # --- CLEAN CONTENT GENERATION ---
    # Strip YAML Frontmatter
    $cleanContent = $content -replace '(?ms)^---\s*[\r\n]+.*?[\r\n]+---\s*[\r\n]*', ''
    
    # Strip Legacy Headers (## Title / ## Labels)
    $cleanContent = $cleanContent -replace '(?ms)^## Title.*?(?=##|\Z)', ''
    $cleanContent = $cleanContent -replace '(?ms)^## Labels.*?(?=##|\Z)', ''
    $cleanContent = $cleanContent -replace '(?ms)^# GitHub Issue:.*?(?=##|\Z)', ''
    
    # Trim leading/trailing whitespace
    $cleanContent = $cleanContent.Trim()

    # Create a temp file for the body to avoid encoding/pipeline issues
    $tempBodyFile = [System.IO.Path]::GetTempFileName()
    Set-Content -Path $tempBodyFile -Value $cleanContent -Encoding UTF8

    try {
        # Check if issue already exists
        $existingNumber = $issueTitleMap[$title]
        
        if ($existingNumber) {
            if ($Update) {
                # UPDATE MODE: Edit the existing issue
                Write-Host "  Existing: #$existingNumber - UPDATING" -ForegroundColor Yellow
                
                # Ensure labels exist
                foreach ($l in $labelArray) {
                    if (![string]::IsNullOrWhiteSpace($l)) {
                        Ensure-Label -LabelName $l
                    }
                }
                
                if (-not $DryRun) {
                    $ghArgs = @("issue", "edit", "$existingNumber", "--title", "$title", "--body-file", "$tempBodyFile")
                    foreach ($l in $labelArray) {
                        if (![string]::IsNullOrWhiteSpace($l)) {
                            $ghArgs += "--add-label"
                            $ghArgs += "$l"
                        }
                    }
                    & gh $ghArgs
                    Write-Host "  Updated #$existingNumber" -ForegroundColor Green
                } else {
                    Write-Host "  [DryRun] Would update #$existingNumber" -ForegroundColor Gray
                }
            } else {
                # SKIP MODE: Don't create duplicate
                Write-Host "  Existing: #$existingNumber - SKIPPING" -ForegroundColor DarkGray
            }
        } else {
            # CREATE NEW
            Write-Host "  New issue - CREATING" -ForegroundColor Green
            
            # Ensure labels exist
            foreach ($l in $labelArray) {
                if (![string]::IsNullOrWhiteSpace($l)) {
                    Ensure-Label -LabelName $l
                }
            }

            if (-not $DryRun) {
                $ghArgs = @("issue", "create", "--title", "$title", "--body-file", "$tempBodyFile")
                foreach ($l in $labelArray) {
                    if (![string]::IsNullOrWhiteSpace($l)) {
                        $ghArgs += "--label"
                        $ghArgs += "$l"
                    }
                }
                & gh $ghArgs
                # Update cache to prevent duplicates if file processed twice
                $issueTitleMap[$title] = "NEW" 
            } else {
                Write-Host "  [DryRun] Would create issue" -ForegroundColor Gray
            }
        }
    } finally {
        # Cleanup temp file
        if (Test-Path $tempBodyFile) {
            Remove-Item $tempBodyFile -Force
        }
    }
    Write-Host "-------------------"
}

Write-Host ""
Write-Host "Done!" -ForegroundColor Green
Write-Host "  Run 'gh issue list' to verify"
Write-Host "  Use -Update flag to sync changes to existing issues"
