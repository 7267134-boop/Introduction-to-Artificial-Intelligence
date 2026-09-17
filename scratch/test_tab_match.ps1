$base = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

for ($i = 1; $i -le 5; $i++) {
    $pattern = '(?s)(<section id="tab-' + $i + '"[^>]*>.*?<!-- Unit Header Card -->\s*<div class="bg-gradient-to-r from-blue-950[^"]*"[^>]*>.*?</div>\s*</div>)'
    $m = [regex]::Match($base, $pattern)
    Write-Host "Tab $i match success: $($m.Success), Length: $($m.Length)"
    if ($m.Success) {
        $lastChars = $m.Value.Substring($m.Value.Length - 40)
        Write-Host "Tab $i ends with: $lastChars"
    }
}

$tab6Pattern = '(?s)<section id="tab-6"[^>]*>.*?</section>'
$m6 = [regex]::Match($base, $tab6Pattern)
Write-Host "Tab 6 match success: $($m6.Success), Length: $($m6.Length)"

$repoPattern = '(?s)<div id="repo-open-tab-6">.*?</details>\s*</div>\s*</div>\s*</div>'
$mRepo = [regex]::Match($base, $repoPattern)
Write-Host "Repo match success: $($mRepo.Success), Length: $($mRepo.Length)"
