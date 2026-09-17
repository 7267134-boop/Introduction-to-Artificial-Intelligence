$lines = [System.IO.File]::ReadAllLines("chapter_11.html", [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"' -and -not ($lines[$i] -match 'modal|fixed inset-0')) {
        Write-Host ("Line " + ($i+1) + ": " + $lines[$i].Trim())
    }
}
