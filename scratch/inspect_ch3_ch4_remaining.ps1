# Inspect remaining dark containers in ch3 and ch4
$ErrorActionPreference = "Stop"

@('chapter_3.html', 'chapter_4.html') | ForEach-Object {
    $file = $_
    $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== $file ===" -ForegroundColor Yellow
    for ($i=0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"' -and -not ($lines[$i] -match 'modal|fixed inset-0')) {
            Write-Host "  Line $($i+1): $($lines[$i].Trim())"
        }
    }
}
