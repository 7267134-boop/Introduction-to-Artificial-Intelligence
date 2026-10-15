$file = "chapter_7.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$replacements = @{
    "בעיית העדפות המרק (עמוד 4 בקובץ הקורס)" = "חידת מודל: בעיית העדפות המרק"
    "החשודים והעדויות (עמודים 7-10 בקובץ הקורס):" = "החשודים והעדויות של שאלת המבחן:"
    "(כגון חידת העדפות המרק בעמוד 4)" = "(כגון חידת העדפות המרק)"
    "בחידת העדפות המרק (עמוד 4)" = "בחידת העדפות המרק"
}

foreach ($k in $replacements.Keys) {
    if ($c.Contains($k)) {
        $c = $c.Replace($k, $replacements[$k])
        Write-Host "Replaced: $k"
    } else {
        Write-Warning "Not found: $k"
    }
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_7.html"

powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 chapter_7.html
