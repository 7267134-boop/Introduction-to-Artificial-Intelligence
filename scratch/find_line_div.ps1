param([string]$FilePath = ".\chapter_8.html")
$lines = [System.IO.File]::ReadAllLines($FilePath, [System.Text.Encoding]::UTF8)
$stack = 0
for ($i = 1064; $i -lt 1361; $i++) {
    $line = $lines[$i]
    $opens = ([regex]::Matches($line, '<div\b')).Count
    $closes = ([regex]::Matches($line, '</div>')).Count
    $diff = $opens - $closes
    $stack += $diff
    if ($diff -ne 0) {
        # Write-Host "$($i+1): diff=$diff, stack=$stack | $line"
    }
}
Write-Host "Tab-2 internal stack diff: $stack"
