$chapters = 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $m = [regex]::Match($txt, 'function\s+showQuestions[\s\S]*?(?=\n\s*(?:function|\<\/script\>))')
    Write-Host "=== CH $c showQuestions ==="
    if ($m.Success) {
        Write-Host $m.Value
    } else {
        Write-Host "NOT FOUND"
    }
    Write-Host "`n-----------------------------------------`n"
}
