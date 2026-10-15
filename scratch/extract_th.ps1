$line = (Get-Content 'C:\Users\72671\.gemini\antigravity-ide\brain\2e10bdc8-a652-43b8-a46a-f42b3952265d\.system_generated\logs\transcript_full.jsonl' -TotalCount 37)[-1]
$json = $line | ConvertFrom-Json
$th = $json.thinking
Set-Content -Path '.\scratch\th_step36.txt' -Value $th -Encoding UTF8
"Done writing th_step36.txt, length: " + $th.Length
