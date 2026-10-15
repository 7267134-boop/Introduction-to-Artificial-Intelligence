$reader = [System.IO.File]::OpenText('C:\Users\72671\.gemini\antigravity-ide\brain\2e10bdc8-a652-43b8-a46a-f42b3952265d\.system_generated\logs\transcript.jsonl')
$lineNum = 0
while ($null -ne ($line = $reader.ReadLine())) {
    $lineNum++
    if ($line -match 'R\(A\)=0' -or $line -match 'R\(D\)=20' -or $line -match 'PDDL') {
        Write-Host "Line $lineNum matches"
        $sub = $line.Substring(0, [Math]::Min(500, $line.Length))
        Write-Host $sub
    }
}
$reader.Close()
