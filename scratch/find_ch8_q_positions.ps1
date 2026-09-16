$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Check where question 1.6, 1.7, 1.8, 1.9, 1.10 are in chapter_8.html
for ($i = 1; $i -le 10; $i++) {
    $m = [regex]::Match($c8, "שאלה 1\.$i")
    if (-not $m.Success) {
        $m = [regex]::Match($c8, "1\.$i")
    }
    Write-Host "Question 1.$i match: $($m.Success), index: $($m.Index)"
}
