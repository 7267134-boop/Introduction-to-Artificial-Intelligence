$reader = [System.IO.File]::OpenText('C:\Users\72671\.gemini\antigravity-ide\brain\2e10bdc8-a652-43b8-a46a-f42b3952265d\.system_generated\logs\transcript_full.jsonl')
$lineNum = 0
while ($null -ne ($line = $reader.ReadLine())) {
    $lineNum++
    if ($line.Contains('"step_index":35')) {
        Write-Host "Found step 35! Length: $($line.Length)"
        $keywords = @('PDDL', 'Mutex', 'Planning', 'Bellman', 'IB3')
        foreach ($kw in $keywords) {
            $idx = 0
            while (($idx = $line.IndexOf($kw, $idx)) -ge 0) {
                Write-Host "Match for $kw at index $idx"
                $start = [Math]::Max(0, $idx - 150)
                $len = [Math]::Min(1200, $line.Length - $start)
                [System.IO.File]::WriteAllText(".\scratch\match_${kw}_${idx}.txt", $line.Substring($start, $len), [System.Text.Encoding]::UTF8)
                $idx += $kw.Length + 400
            }
        }
        break
    }
}
$reader.Close()
Write-Host "Done scanning step 35"
