$parts = @(
    'scratch/ch8_part1_head.html',
    'scratch/ch8_part2_sidebar.html',
    'scratch/ch8_part3_tab1.html',
    'scratch/ch8_part4_tab2.html',
    'scratch/ch8_part5_tab3.html',
    'scratch/ch8_part6_tab4.html',
    'scratch/ch8_part7_tab5.html',
    'scratch/ch8_part8_tab6.html',
    'scratch/ch8_part9_modal.html',
    'scratch/ch8_part10a_repo.html',
    'scratch/ch8_part10b_repo.html',
    'scratch/ch8_part11_footer.html'
)

$sb = [System.Text.StringBuilder]::new()

foreach ($p in $parts) {
    if (-not (Test-Path $p)) {
        Write-Error "Missing part file: $p"
        exit 1
    }
    $text = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
    [void]$sb.AppendLine($text)
}

$dest = 'chapter_8.html'
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($dest, $sb.ToString(), $utf8NoBom)

Write-Host "Successfully built $dest ! Length: $($sb.Length) chars ($([math]::Round($sb.Length / 1KB, 1)) KB)"
