$bytes = [System.IO.File]::ReadAllBytes('scratch/ch7_svg2_new.html')
Write-Host "Byte count in ch7_svg2_new.html: $($bytes.Length)"
$str = [System.Text.Encoding]::UTF8.GetString($bytes)
$idx = $str.IndexOf('Modus')
Write-Host "Index of Modus: $idx"
if ($idx -ge 0) {
    $start = [Math]::Max(0, $idx - 50)
    $len = [Math]::Min(100, $str.Length - $start)
    Write-Host "Surrounding Modus:"
    Write-Host $str.Substring($start, $len)
}

$ch7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$pos = $ch7.IndexOf('ch7-svg-tab2')
if ($pos -ge 0) {
    Write-Host "In chapter_7.html around ch7-svg-tab2:"
    Write-Host $ch7.Substring($pos, 400)
}
