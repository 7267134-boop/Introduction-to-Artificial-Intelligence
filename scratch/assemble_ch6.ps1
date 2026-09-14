$files = @(
    "scratch\ch6_head_sidebar.html",
    "scratch\ch6_tab1.html",
    "scratch\ch6_tab2.html",
    "scratch\ch6_tab3.html",
    "scratch\ch6_tab4.html",
    "scratch\ch6_tab5.html",
    "scratch\ch6_tab6.html",
    "scratch\ch6_modal_repo.html"
)

$utf8 = [System.Text.Encoding]::UTF8
$sb = New-Object System.Text.StringBuilder

foreach ($f in $files) {
    if (Test-Path $f) {
        $content = [System.IO.File]::ReadAllText($f, $utf8)
        [void]$sb.AppendLine($content)
    } else {
        Write-Error "File not found: $f"
        exit 1
    }
}

[System.IO.File]::WriteAllText("chapter_6.html", $sb.ToString(), $utf8)
$outSize = (Get-Item "chapter_6.html").Length
Write-Host "SUCCESS: chapter_6.html assembled, size: $outSize bytes"
