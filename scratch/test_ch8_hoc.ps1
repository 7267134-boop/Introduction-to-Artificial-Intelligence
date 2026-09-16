$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$oldPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?document\.addEventListener\(''keydown'''
$m = [regex]::Match($c8, $oldPattern)
Write-Host "Chapter 8 match success: $($m.Success), Length: $($m.Length)"
