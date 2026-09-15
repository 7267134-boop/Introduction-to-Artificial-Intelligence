# PowerShell Build Script for Chapter 9 HTML Assembly
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$files = @(
    "scratch/ch9_part1_head.html",
    "scratch/ch9_part2_sidebar.html",
    "scratch/ch9_part3_tab1.html",
    "scratch/ch9_part4_tab2.html",
    "scratch/ch9_part5_tab3.html",
    "scratch/ch9_part6_tab4.html",
    "scratch/ch9_part7_tab5.html",
    "scratch/ch9_part8_tab6.html",
    "scratch/ch9_part9_modal.html",
    "scratch/ch9_part10a_repo.html",
    "scratch/ch9_part10b_repo.html",
    "scratch/ch9_part11_footer.html"
)

$sb = New-Object System.Text.StringBuilder
foreach ($f in $files) {
    if (Test-Path $f) {
        $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        [void]$sb.AppendLine($content)
    } else {
        Write-Error "File not found: $f"
        exit 1
    }
}

[System.IO.File]::WriteAllText("chapter_9.html", $sb.ToString(), [System.Text.Encoding]::UTF8)
$len = (Get-Item "chapter_9.html").Length
Write-Output "Successfully assembled chapter_9.html ($len bytes)"
