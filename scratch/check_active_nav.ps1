8..11 | ForEach-Object {
    $ch = $_
    $c = [System.IO.File]::ReadAllText("chapter_$ch.html", [System.Text.Encoding]::UTF8)
    Write-Host "Ch $ch has #60a5fa: " $c.Contains("#60a5fa")
    Write-Host "Ch $ch has rgba(37, 99, 235: " $c.Contains("rgba(37, 99, 235")
}
