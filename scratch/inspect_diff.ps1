@(3, 4, 5) | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $diff = git diff $file
    Write-Host ("=== DIFF FOR CHAPTER {0} ({1} lines) ===" -f $ch, ($diff -split "`r?`n").Length)
    $added = ($diff -split "`r?`n") | Where-Object { $_ -match '^\+[^\+]' }
    Write-Host ("Added lines in {0}: {1}" -f $file, $added.Length)
    $added | Select-Object -First 10 | ForEach-Object { Write-Host "  " $_ }
}
