# Build script for Chapter 11
$parts = @(
    "scratch\ch11_part1_head.html",
    "scratch\ch11_part2_sidebar.html",
    "scratch\ch11_part3_tab1.html",
    "scratch\ch11_part4_tab2.html",
    "scratch\ch11_part5_tab3.html",
    "scratch\ch11_part6_tab4.html",
    "scratch\ch11_part7_tab5.html",
    "scratch\ch11_part8_tab6.html",
    "scratch\ch11_part9_modal.html",
    "scratch\ch11_part10a_repo.html",
    "scratch\ch11_part10b_repo.html",
    "scratch\ch11_part11_footer.html"
)

$utf8 = New-Object System.Text.UTF8Encoding($false)
$builder = New-Object System.Text.StringBuilder

foreach ($part in $parts) {
    if (Test-Path $part) {
        $text = [System.IO.File]::ReadAllText($part, $utf8)
        [void]$builder.AppendLine($text)
        Write-Host "Appended $part"
    } else {
        Write-Error "Missing part $part"
        exit 1
    }
}

[System.IO.File]::WriteAllText("chapter_11.html", $builder.ToString(), $utf8)
Write-Host "Successfully built chapter_11.html! Total length: $($builder.Length) characters."
