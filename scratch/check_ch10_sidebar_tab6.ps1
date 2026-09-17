$ch10 = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_10.html", [System.Text.Encoding]::UTF8)

$idx = $ch10.IndexOf('btn-tab-6')
if ($idx -gt 0) {
    $sub = $ch10.Substring($idx - 300, 500)
    Write-Host "Ch10 around btn-tab-6 in sidebar:"
    Write-Host $sub
}
