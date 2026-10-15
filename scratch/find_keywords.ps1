$reader = [System.IO.File]::OpenText('C:\Users\72671\.gemini\antigravity-ide\brain\2e10bdc8-a652-43b8-a46a-f42b3952265d\.system_generated\logs\transcript.jsonl')
$lineNum = 0
while ($null -ne ($line = $reader.ReadLine())) {
    $lineNum++
    if ($line -match '\"step_index\":35') {
        Write-Host "Found step 35! Length: $($line.Length)"
        # Search inside step 35 for keywords
        $keywords = @('שיעור 8', 'שיעור 10', 'שיעור 11', 'PDDL', 'Planning', 'Mutex', 'מעדן')
        foreach ($kw in $keywords) {
            $idx = $line.IndexOf($kw)
            if ($idx -ge 0) {
                Write-Host "Match for $kw at index $idx"
                $start = [Math]::Max(0, $idx - 100)
                $len = [Math]::Min(1000, $line.Length - $start)
                Write-Host $line.Substring($start, $len)
                Write-Host "----------------------------------"
            }
        }
    }
}
$reader.Close()
