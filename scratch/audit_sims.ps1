$simDir = "simulations"
$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11

$out = @()

foreach ($c in $chapters) {
    for ($s = 1; $s -le 5; $s++) {
        $simFile = Join-Path $simDir "sim_${c}_${s}.js"
        if (-not (Test-Path $simFile)) {
            $out += [PSCustomObject]@{
                Sim = "sim_${c}_${s}"
                Lines = 0
                SizeKB = 0
                Auto = $false
                Step = $false
                Reset = $false
            }
            continue
        }

        $rawBytes = [System.IO.File]::ReadAllBytes($simFile)
        $txt = [System.Text.Encoding]::UTF8.GetString($rawBytes)
        $lines = ($txt -split "`n").Count
        $sizeKB = [math]::Round($rawBytes.Length / 1KB, 1)

        $lower = $txt.ToLower()
        $hasAuto = $lower.Contains("auto")
        $hasStep = $lower.Contains("step") -or $lower.Contains("manual") -or $lower.Contains("interactive")
        $hasReset = $lower.Contains("reset")

        $out += [PSCustomObject]@{
            Sim = "sim_${c}_${s}"
            Lines = $lines
            SizeKB = $sizeKB
            Auto = $hasAuto
            Step = $hasStep
            Reset = $hasReset
        }
    }
}

$out | Format-Table -AutoSize | Out-String | Write-Host
