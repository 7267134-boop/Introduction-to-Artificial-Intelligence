for ($t = 1; $t -le 6; $t++) {
    $f = "scratch/ch7_wb$t.html"
    if (Test-Path $f) {
        $txt = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        Write-Host "File $f exists, length: $($txt.Length), contains welcome-box: $($txt.Contains('welcome-box'))"
    } else {
        Write-Host "File $f NOT FOUND!"
    }
}
