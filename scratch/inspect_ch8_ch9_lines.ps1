$f8 = "chapter_8.html"
$lines8 = [System.IO.File]::ReadAllLines($f8, [System.Text.Encoding]::UTF8)
Write-Host "=== chapter_8.html ==="
for ($i = 0; $i -lt $lines8.Length; $i++) {
    if ($lines8[$i] -match 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"' -and -not ($lines8[$i] -match 'modal|fixed inset-0')) {
        Write-Host ("Line " + ($i+1) + ": " + $lines8[$i].Trim())
    }
}

$f9 = "chapter_9.html"
$lines9 = [System.IO.File]::ReadAllLines($f9, [System.Text.Encoding]::UTF8)
Write-Host "=== chapter_9.html ==="
for ($i = 0; $i -lt $lines9.Length; $i++) {
    if ($lines9[$i] -match 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"' -and -not ($lines9[$i] -match 'modal|fixed inset-0')) {
        Write-Host ("Line " + ($i+1) + ": " + $lines9[$i].Trim())
    }
}
