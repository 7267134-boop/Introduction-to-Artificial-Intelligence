$c = [System.IO.File]::ReadAllText("chapter_7.html", [System.Text.Encoding]::UTF8)
$ms = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"')
$count = 0
foreach ($m in $ms) {
    if (-not ($m.Value -match 'modal|fixed inset-0')) {
        Write-Host "Remaining in ch7: $($m.Value)"
        $count++
    }
}
Write-Host "Remaining non-modal dark containers in Chapter 7: $count"
