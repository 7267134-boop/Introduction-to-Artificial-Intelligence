$parts = @(
    'scratch\ch11_part1_head.html',
    'scratch\ch11_part2_sidebar.html',
    'scratch\ch11_part3_tab1.html',
    'scratch\ch11_part4_tab2.html',
    'scratch\ch11_part5_tab3.html',
    'scratch\ch11_part6_tab4.html',
    'scratch\ch11_part7_tab5.html',
    'scratch\ch11_part8_tab6.html',
    'scratch\ch11_part9_modal.html',
    'scratch\ch11_part10a_repo.html',
    'scratch\ch11_part10b_repo.html',
    'scratch\ch11_part11_footer.html'
)
foreach ($p in $parts) {
    $c = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
    $o = [regex]::Matches($c, '<div(\s+[^>]*)?>').Count
    $cl = [regex]::Matches($c, '</div>').Count
    Write-Host "$p : open=$o, close=$cl, diff=$($cl - $o)"
}
