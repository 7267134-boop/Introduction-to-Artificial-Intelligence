$lines = [System.IO.File]::ReadAllLines(".\chapter_9.html", [System.Text.Encoding]::UTF8)
$results = @()
for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l.Contains('class="text-sm md:text-base"') -and $i -ge 2000 -and $i -le 3750) {
        $startTag = '<span class="text-sm md:text-base">'
        $endTag = '</span>'
        $sIdx = $l.IndexOf($startTag)
        if ($sIdx -ge 0) {
            $sIdx += $startTag.Length
            $eIdx = $l.IndexOf($endTag, $sIdx)
            if ($eIdx -gt $sIdx) {
                $title = $l.Substring($sIdx, $eIdx - $sIdx).Trim()
                $results += [PSCustomObject]@{
                    line = $i + 1
                    title = $title
                }
            }
        }
    }
}
$json = $results | ConvertTo-Json -Depth 2
[System.IO.File]::WriteAllText(".\scratch\extracted_titles.json", $json, [System.Text.Encoding]::UTF8)
[Console]::WriteLine("Extracted " + $results.Count + " titles.")
