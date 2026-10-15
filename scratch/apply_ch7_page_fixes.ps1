$file = "chapter_7.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
$json = [System.IO.File]::ReadAllText("scratch\ch7_page_fixes.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

foreach ($item in $json) {
    if ($c.Contains($item.old)) {
        $c = $c.Replace($item.old, $item.new)
        Write-Host "Replaced: $($item.old)"
    } else {
        Write-Warning "Not found: $($item.old)"
    }
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_7.html"

powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 chapter_7.html
