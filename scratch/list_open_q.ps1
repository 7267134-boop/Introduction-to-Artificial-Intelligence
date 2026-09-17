$c = [System.IO.File]::ReadAllLines(".\chapter_9.html", [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $c.Length; $i++) {
    if ($c[$i].Contains('class="text-sm md:text-base"') -and $c[$i].Contains('Open Q') -or ($c[$i-1] -and $c[$i-1].Contains('Open Q'))) {
        [Console]::WriteLine(($i+1).ToString() + ": " + $c[$i].Trim())
    } elseif ($c[$i].Contains('Open Q')) {
        [Console]::WriteLine(($i+1).ToString() + " (comment): " + $c[$i].Trim())
    }
}
