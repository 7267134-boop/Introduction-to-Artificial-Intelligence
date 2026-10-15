1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    Write-Host ("Testing Chapter {0}..." -f $ch)
    powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 $file
}
