$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

$idx1 = $c.IndexOf('id="tab-3"')
$sub3 = $c.Substring($idx1, 10000)

# Check all 'text-amber' or 'text-emerald' or 'text-slate' in tab 3
$mMatches = [regex]::Matches($sub3, 'class="[^"]*text-(?:amber|emerald|slate|stone|cyan|rose)-[1234][0-9][0-9][^"]*"')
Write-Host "Found $($mMatches.Count) light text classes in Tab 3:"
foreach ($m in $mMatches) {
    Write-Host $m.Value
}
