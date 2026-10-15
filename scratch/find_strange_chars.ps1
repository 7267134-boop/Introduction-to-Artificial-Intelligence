1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    if (Test-Path $file) {
        $text = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        
        # Regex for any character outside standard ASCII, Hebrew, common math/punctuation symbols, emojis
        # Standard: [\x00-\x7F] (ASCII)
        # Hebrew: [\u0590-\u05FF]
        # Punctuation/Symbols: [\u2000-\u22FF\u2500-\u27FF]
        # Emojis: [\uD800-\uDBFF][\uDC00-\uDFFF]
        $weirdMatches = [regex]::Matches($text, '[^\x00-\x7F\u0590-\u05FF\u2000-\u22FF\u2500-\u27FF\uD800-\uDFFF]')
        
        $groups = $weirdMatches | Group-Object Value | Sort-Object Count -Descending
        if ($groups.Count -gt 0) {
            Write-Host "Chapter $ch has strange characters:"
            $groups | ForEach-Object {
                $code = [int][char]$_.Name
                Write-Host ("  Char: '{0}' (U+{1:X4}) Count: {2}" -f $_.Name, $code, $_.Count)
            }
        }
    }
}
