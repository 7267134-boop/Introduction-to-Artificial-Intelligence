$lines = [System.IO.File]::ReadAllLines(".\chapter_8.html", [System.Text.Encoding]::UTF8)
$stack = @()
for ($i = 1064; $i -lt 1361; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<(/?)div\b([^>]*)>')
    foreach ($m in $matches) {
        if ($m.Groups[1].Value -eq "") {
            $stack += "$($i+1): $($m.Value)"
        } else {
            if ($stack.Count -gt 0) {
                $stack = $stack[0..($stack.Count - 2)]
            } else {
                Write-Host "Extra close at line $($i+1)"
            }
        }
    }
}
Write-Host "Unclosed in tab-2 count: $($stack.Count)"
$stack | ForEach-Object { Write-Host "Unclosed div: $_" }
