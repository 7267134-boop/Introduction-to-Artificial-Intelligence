$chapters = 1, 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $m = [regex]::Match($txt, 'tailwind\.config\s*=\s*\{[\s\S]*?\};?')
    Write-Host "=== CH $c Tailwind Config ==="
    if ($m.Success) {
        Write-Host $m.Value
    } else {
        Write-Host "NOT FOUND"
    }
}
