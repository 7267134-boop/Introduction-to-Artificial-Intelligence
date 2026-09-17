$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Find all occurrences of light text classes on light cards
$lightColors = 'text-slate-200|text-slate-100|text-slate-300|text-white|text-stone-200|text-stone-100|text-stone-300|text-amber-300|text-amber-400|text-emerald-400'
$matches = [regex]::Matches($c, "(?s)<div[^>]*class=""[^""]*(?:from-amber-50|bg-white|bg-slate-50|bg-amber-50)[^""]*""[^>]*>.*?(?:$lightColors).*?</div>")

Write-Host "Found $($matches.Count) potential contrast issues:"
foreach ($m in $matches) {
    if ($m.Value.Length -lt 1500) {
        Write-Host "--- Match (len $($m.Value.Length)) ---"
        Write-Host $m.Value.Substring(0, [Math]::Min(300, $m.Value.Length))
    }
}
