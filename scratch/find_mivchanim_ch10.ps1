$raw = [System.IO.File]::ReadAllBytes("chapter_10.html")
$c = [System.Text.Encoding]::UTF8.GetString($raw)
$w7 = -join @(0x05de, 0x05d1, 0x05d7, 0x05e0, 0x05d9, 0x05dd | ForEach-Object { [char]$_ })
$idx = $c.IndexOf($w7)
if ($idx -ge 0) {
    Write-Output "Found at index $idx"
    Write-Output $c.Substring([Math]::Max(0, $idx - 100), 220)
}
