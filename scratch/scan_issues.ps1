$report = @()

$nirPattern = [regex]::Escape([char]0x05E0 + [char]0x05D9 + [char]0x05E8) + '\s+' + [regex]::Escape([char]0x05D0 + [char]0x05D3 + [char]0x05E8)
$dvirPattern = [regex]::Escape([char]0x05D3 + [char]0x05D1 + [char]0x05D9 + [char]0x05E8)
$ayeletPattern = [regex]::Escape([char]0x05D0 + [char]0x05D9 + [char]0x05D9 + [char]0x05DC + [char]0x05EA)

1..11 | ForEach-Object {
    $file = ".\chapter_$_.html"
    if (Test-Path $file) {
        $text = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        
        $uffdMatches = [regex]::Matches($text, [char]0xFFFD)
        $uffdCount = $uffdMatches.Count
        
        $qmMatches = [regex]::Matches($text, '\?{3,}')
        $qmCount = $qmMatches.Count
        
        $nirMatches = [regex]::Matches($text, $nirPattern)
        $nirCount = $nirMatches.Count
        
        $dvirMatches = [regex]::Matches($text, $dvirPattern)
        $dvirCount = $dvirMatches.Count

        $ayeletMatches = [regex]::Matches($text, $ayeletPattern)
        $ayeletCount = $ayeletMatches.Count
        
        # Check for typical mojibake characters like \u00C3, \u00D7 (raw utf8 interpreted as ansi)
        $mojibakeMatches = [regex]::Matches($text, '[\u00C2\u00C3\u00D7][\u0080-\u00BF]')
        $mojibakeCount = $mojibakeMatches.Count

        $report += [PSCustomObject]@{
            Chapter = $_
            Uffd = $uffdCount
            TripleQM = $qmCount
            NirAdar = $nirCount
            Dvir = $dvirCount
            Ayelet = $ayeletCount
            Mojibake = $mojibakeCount
        }
    }
}

$report | Format-Table -AutoSize
