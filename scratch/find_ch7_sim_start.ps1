$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Search for /questions-repo or simulations script tags
$idxSim = $c7.IndexOf('sim_7_1.js')
Write-Host "Index of sim_7_1.js: $idxSim"
if ($idxSim -ge 0) {
    Write-Host "Before sim_7_1.js (300 chars):"
    Write-Host $c7.Substring([Math]::Max(0, $idxSim - 300), 300)
}
