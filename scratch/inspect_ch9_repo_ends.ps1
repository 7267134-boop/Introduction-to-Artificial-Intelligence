$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $openId = "repo-open-tab-$t"
    $mcqId = "repo-mcq-tab-$t"
    $openIdx = $c9.IndexOf("id=""$openId""")
    $mcqIdx = $c9.IndexOf("id=""$mcqId""")
    Write-Host "Tab $t : OpenIdx=$openIdx, McqIdx=$mcqIdx"
}
