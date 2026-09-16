$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $openId = "repo-open-tab-$t"
    $mcqId = "repo-mcq-tab-$t"
    $openIdx = $c9.IndexOf("id=""$openId""")
    $mcqIdx = $c9.IndexOf("id=""$mcqId""")
    
    # Check what comes after openIdx
    $openNextDivider = $c9.IndexOf("<!-- ===", $openIdx)
    $openDividerSnippet = $c9.Substring($openNextDivider - 30, 40)
    
    # Check what comes after mcqIdx
    $mcqNextDivider = $c9.IndexOf("<!-- ===", $mcqIdx)
    if ($mcqNextDivider -lt 0) {
        $mcqNextDivider = $c9.IndexOf("</div><!-- /questions-repo -->", $mcqIdx)
    }
    $mcqDividerSnippet = $c9.Substring($mcqNextDivider - 30, 40)
    
    Write-Host "Tab $t Open delimiter snippet: [$openDividerSnippet]"
    Write-Host "Tab $t MCQ delimiter snippet:  [$mcqDividerSnippet]"
}
