param([string]$FilePath = ".\chapter_8.html")
$lines = [System.IO.File]::ReadAllLines($FilePath, [System.Text.Encoding]::UTF8)
$stack = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $opens = ([regex]::Matches($line, '<div\b')).Count
    $closes = ([regex]::Matches($line, '</div>')).Count
    $stack += ($opens - $closes)
    if ($line -match '<section id="tab-') {
        Write-Host "Start of section $($i+1): $line -> stack=$stack"
    }
    if ($line -match '</section>') {
        Write-Host "End of section $($i+1): stack=$stack"
    }
}
Write-Host "Final Stack: $stack"
