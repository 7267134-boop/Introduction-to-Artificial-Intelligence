$files = @(
    "scratch\ch7_head_sidebar.html",
    "scratch\ch7_tab1.html",
    "scratch\ch7_tab2.html",
    "scratch\ch7_tab3.html",
    "scratch\ch7_tab4.html",
    "scratch\ch7_tab5.html",
    "scratch\ch7_tab6.html",
    "scratch\ch7_modal_head.html",
    "scratch\ch7_modal_tab1.html",
    "scratch\ch7_modal_tab2.html",
    "scratch\ch7_modal_tab3.html",
    "scratch\ch7_modal_tab4.html",
    "scratch\ch7_modal_tab5.html",
    "scratch\ch7_modal_tail.html"
)

$outputPath = "chapter_7.html"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$writer = [System.IO.File]::CreateText($outputPath)

try {
    foreach ($f in $files) {
        if (-not (Test-Path $f)) {
            Write-Error "Missing file: $f"
            exit 1
        }
        $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $writer.Write($content)
        $writer.Write("`n")
        Write-Host "Appended: $f"
    }
} finally {
    $writer.Dispose()
}

$fileSize = (Get-Item $outputPath).Length
Write-Host "Successfully assembled chapter_7.html. Total size: $fileSize bytes"
