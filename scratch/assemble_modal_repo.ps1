$files = @(
    "scratch\ch6_modal_head.html",
    "scratch\ch6_modal_tab1.html",
    "scratch\ch6_modal_tab2.html",
    "scratch\ch6_modal_tab3.html",
    "scratch\ch6_modal_tab4.html",
    "scratch\ch6_modal_tab5.html",
    "scratch\ch6_modal_tail.html"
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

[System.IO.File]::WriteAllText("scratch\ch6_modal_repo.html", $sb.ToString(), $utf8)
$size = (Get-Item "scratch\ch6_modal_repo.html").Length
Write-Host "SUCCESS: scratch\ch6_modal_repo.html created, size: $size bytes"
