# Script to add presentation link button to chapters 2-11

$folderName = (Get-ChildItem -Directory | Where-Object { $_.Name -like "*חדשה*" }).Name
Write-Host "Detected PDF folder: $folderName"

$summaryTabs = @{
    2 = 'tab-7'
    3 = 'tab-7'
    4 = 'tab-6'
    5 = 'tab-6'
    6 = 'tab-6'
    7 = 'tab-6'
    8 = 'tab-7'
    9 = 'tab-6'
    10 = 'tab-6'
    11 = 'tab-6'
}

2..11 | ForEach-Object {
    $num = $_
    $file = "chapter_$num.html"
    $tabId = $summaryTabs[$num]
    
    $content = [System.IO.File]::ReadAllText("$PWD\$file", [System.Text.Encoding]::UTF8)
    
    if ($content -match "מצגת סיכום פרק $num") {
        Write-Host "Chapter $num already has presentation link. Skipping."
        return
    }
    
    # Locate the summary tab button in the sidebar (before </aside>)
    # Find the nav item containing btn-$tabId
    $pattern = "(?s)(<!--\s*(?:Tab\s*\d+|tab-\d+)[^>]*-->\s*<div class=""relative group/nav mb-1"">\s*<button onclick=""showTab\('$tabId'\)"" id=""btn-$tabId"".*?</div>)"
    
    $m = [regex]::Match($content, $pattern)
    if (-not $m.Success) {
        # Fallback pattern without the comment
        $pattern = "(?s)(<div class=""relative group/nav mb-1"">\s*<button onclick=""showTab\('$tabId'\)"" id=""btn-$tabId"".*?</div>)"
        $m = [regex]::Match($content, $pattern)
    }
    
    if ($m.Success) {
        $matchedNav = $m.Groups[1].Value
        
        $presBtn = @"

            <!-- Presentation Link -->
            <div class="relative group/nav mb-1">
                <a href="$folderName/$num.pdf" target="_blank" rel="noopener noreferrer"
                    class="nav-btn no-underline flex items-center cursor-pointer"
                    title="פתיחת מצגת סיכום פרק $num בחלון חדש (PDF)">
                    <span>📊 מצגת סיכום פרק $num</span>
                    <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-amber-700/70 group-hover/nav:text-amber-800 flex items-center gap-0.5 font-sans font-bold">
                        <span class="text-[10px] bg-amber-100/90 border border-amber-300/80 px-1 py-0.5 rounded leading-none">PDF</span>
                        <span class="text-xs">↗</span>
                    </span>
                </a>
            </div>
"@
        
        # If chapter 8, check if </div> for nav container is needed
        if ($num -eq 8) {
            # Let's inspect what follows matchedNav in chapter 8
            $pos = $m.Index + $m.Length
            $after = $content.Substring($pos, [Math]::Min(100, $content.Length - $pos))
            if ($after -notmatch '^\s*</div>') {
                $presBtn = $presBtn + "`n        </div>"
            }
        }
        
        $newNav = $matchedNav + $presBtn
        $content = $content.Substring(0, $m.Index) + $newNav + $content.Substring($m.Index + $m.Length)
        [System.IO.File]::WriteAllText("$PWD\$file", $content, [System.Text.Encoding]::UTF8)
        Write-Host "Successfully updated $file"
    } else {
        Write-Error "Could not find summary tab for $file"
    }
}
