$reader = [System.IO.File]::OpenText('C:\Users\72671\.gemini\antigravity-ide\brain\2e10bdc8-a652-43b8-a46a-f42b3952265d\.system_generated\logs\transcript_full.jsonl')
$lineNum = 0
while ($null -ne ($line = $reader.ReadLine())) {
    $lineNum++
    if ($line.Contains('PDDL')) {
        Write-Host "PDDL at line $lineNum, len: $($line.Length)"
        $idx = $line.IndexOf('PDDL')
        $start = [Math]::Max(0, $idx - 100)
        $len = [Math]::Min(1000, $line.Length - $start)
        [System.IO.File]::WriteAllText(".\scratch\pddl_line_${lineNum}.txt", $line.Substring($start, $len), [System.Text.Encoding]::UTF8)
    }
}
$reader.Close()
