$ch11 = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

$idx = $ch11.IndexOf('btn-tab-6')
if ($idx -gt 0) {
    $sub = $ch11.Substring($idx - 300, 500)
    Write-Host "Ch11 around btn-tab-6 in sidebar:"
    Write-Host $sub
}
