$ErrorActionPreference = "Stop"

$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    # Remove old navigation button states block if present
    $oldNavBlockPattern = '(?s)\/\*\s*Navigation Button States\s*\*\/.*?(?=\s*aside\s*\{|\s*\/\*\s*Sidebar transitions)'
    if ($c -match $oldNavBlockPattern) {
        $c = [regex]::Replace($c, $oldNavBlockPattern, "", 1)
        Write-Host "Removed old nav block in Ch $ch"
    }

    # Also check if another variation exists
    $altOldNav = '(?s)\.nav-btn\s*\{.*?\.nav-group-title\s*\{[^}]*\}'
    if ($c -match $altOldNav -and $c.IndexOf(".nav-btn") -lt $c.IndexOf("#sidebar-toggle-btn")) {
        $c = [regex]::Replace($c, $altOldNav, "", 1)
        Write-Host "Removed alt old nav block in Ch $ch"
    }

    # Re-apply golden CSS block
    $cssPattern = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*(\/\*\s*Callout|\/\*\s*MCQ|\.concept-box|\.mcq-option-btn))'
    if ($c -match $cssPattern) {
        $c = [regex]::Replace($c, $cssPattern, $templates.cssBlock, 1)
    }

    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Re-applied golden CSS to Ch $ch" -ForegroundColor Green
}
