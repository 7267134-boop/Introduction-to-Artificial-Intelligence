$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $idxOpen = $c7.IndexOf("id=`"repo-open-tab-$t`"")
    $idxMcq = $c7.IndexOf("id=`"repo-mcq-tab-$t`"")
    Write-Host "Tab $t - open idx: $idxOpen, mcq idx: $idxMcq"
}

# Check what comes after repo-mcq-tab-6
$idxMcq6 = $c7.IndexOf('id="repo-mcq-tab-6"')
if ($idxMcq6 -ge 0) {
    $after6 = $c7.Substring($idxMcq6, [Math]::Min(3000, $c7.Length - $idxMcq6))
    Write-Host "`nLast 500 chars after repo-mcq-tab-6:"
    Write-Host $after6.Substring([Math]::Max(0, $after6.Length - 500))
}
