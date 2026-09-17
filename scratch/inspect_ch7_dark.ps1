$lines = [System.IO.File]::ReadAllLines("chapter_7.html", [System.Text.Encoding]::UTF8)
$indices = @(903, 916, 957, 1091, 1286, 1296, 1394, 1574, 1876, 1917, 2006, 2251, 2319, 2442, 2649)
foreach ($idx in $indices) {
    Write-Host ("=== Line " + $idx + " ===")
    $start = [Math]::Max(0, $idx - 2)
    $end = [Math]::Min($lines.Length - 1, $idx + 2)
    for ($j = $start; $j -le $end; $j++) {
        Write-Host $lines[$j]
    }
}
