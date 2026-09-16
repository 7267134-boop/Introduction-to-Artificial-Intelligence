8..11 | ForEach-Object {
    $src = "chapter_$_.html.bak"
    $dst = "chapter_$_.html"
    if (Test-Path $src) {
        Copy-Item $src $dst -Force
        Write-Host "Restored $dst from $src"
    }
}
