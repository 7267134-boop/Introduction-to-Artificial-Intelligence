# PowerShell Build Script for Chapter 10 HTML Assembly
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$files = @(
    "scratch/ch10_part1_head.html",
    "scratch/ch10_part2_sidebar.html",
    "scratch/ch10_part3_tab1.html",
    "scratch/ch10_part4_tab2.html",
    "scratch/ch10_part5_tab3.html",
    "scratch/ch10_part6_tab4.html",
    "scratch/ch10_part7_tab5.html",
    "scratch/ch10_part8_tab6.html",
    "scratch/ch10_part9_modal.html",
    "scratch/ch10_part10a_repo.html",
    "scratch/ch10_part10b_repo.html",
    "scratch/ch10_part11_footer.html"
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

[System.IO.File]::WriteAllText("chapter_10.html", $sb.ToString(), [System.Text.Encoding]::UTF8)
$len = (Get-Item "chapter_10.html").Length
Write-Output "Successfully assembled chapter_10.html ($len bytes)"
