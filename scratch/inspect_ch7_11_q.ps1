$chapters = 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    Write-Host "=================== CH $c ==================="
    for ($t = 1; $t -le 6; $t++) {
        $openId = "repo-open-tab-$t"
        $mcqId = "repo-mcq-tab-$t"
        
        $hasOpen = $txt.Contains("id=`"$openId`"")
        $hasMcq = $txt.Contains("id=`"$mcqId`"")
        
        $openCount = 0
        $mcqCount = 0
        $optClickCount = 0
        
        if ($hasOpen) {
            $m = [regex]::Match($txt, "id=`"$openId`"[\s\S]*?(?=(?:id=`"repo-|\<\/div\>\s*\<\/div\>\s*\<\/body\>|\Z))")
            if ($m.Success) {
                $openCount = ([regex]::Matches($m.Value, '<details')).Count
            }
        }
        if ($hasMcq) {
            $m = [regex]::Match($txt, "id=`"$mcqId`"[\s\S]*?(?=(?:id=`"repo-|\<\/div\>\s*\<\/div\>\s*\<\/body\>|\Z))")
            if ($m.Success) {
                $mcqCount = ([regex]::Matches($m.Value, 'class="[^"]*q-item-box')).Count
                $optClickCount = ([regex]::Matches($m.Value, 'handleOptionClick')).Count
            }
        }
        Write-Host "Tab $t : Open=$hasOpen (Count:$openCount) | MCQ=$hasMcq (BoxCount:$mcqCount, OptClicks:$optClickCount)"
    }
}
