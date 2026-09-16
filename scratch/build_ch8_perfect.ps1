# Master Build Script for Chapter 8 - 100% Surgical & Mathematically Precise
$ErrorActionPreference = 'Stop'

Write-Host "Reading pristine chapter_8.html..."
$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js
Write-Host "Step 1: Removing theme-manager.js..."
$c8 = $c8.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js removed. Count: $([regex]::Matches($c8, 'theme-manager\.js').Count)"

# 2. Fix Layout
Write-Host "Step 2: Fixing Layout..."
$oldAside = 'w-80 flex-shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col justify-between h-full fixed top-0 right-0 z-30 transition-transform duration-300 shadow-2xl'
$newAside = 'w-80 flex-shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col justify-between h-full shadow-2xl z-20 transition-all duration-300'
if ($c8.Contains($oldAside)) {
    $c8 = $c8.Replace($oldAside, $newAside)
    Write-Host "Aside fixed positioning removed."
}

$oldMain = '<main id="main-content" class="flex-1 overflow-y-auto mr-80 transition-all duration-300 h-full p-4 md:p-8 lg:p-12">'
$newMain = '<main id="main-content" class="flex-1 overflow-y-auto scroll-smooth bg-slate-50 relative transition-all duration-300 h-full p-4 md:p-8 lg:p-12">'
if ($c8.Contains($oldMain)) {
    $c8 = $c8.Replace($oldMain, $newMain)
    Write-Host "Main mr-80 removed."
}

# 3. Update handleOptionClick for interactive retries
Write-Host "Step 3: Updating handleOptionClick..."
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?</script>\s*</head>'
$mHoc = [regex]::Match($c8, $oldHocPattern)
if ($mHoc.Success) {
    $newHoc = @'
function handleOptionClick(btn, isCorrect, qId) {
            const parent = btn.closest('.mcq-card');
            if (!parent) return;

            if (isCorrect) {
                const buttons = parent.querySelectorAll('.mcq-option-btn');
                buttons.forEach(b => {
                    b.disabled = true;
                    b.classList.remove('hover:bg-slate-50', 'hover:border-slate-300', 'hover:border-blue-300');
                });

                btn.classList.add('correct-opt');
                if (!btn.querySelector('.badge-feedback')) {
                    const badge = document.createElement('span');
                    badge.className = 'text-emerald-600 font-bold mr-2 badge-feedback';
                    badge.textContent = '✓ תשובה נכונה!';
                    btn.appendChild(badge);
                }

                const explanation = parent.querySelector('.mcq-explanation');
                if (explanation) {
                    explanation.open = true;
                    if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
                        MathJax.typesetPromise([explanation]).catch(err => console.error(err));
                    }
                }
            } else {
                btn.disabled = true;
                btn.classList.add('wrong-opt');
                if (!btn.querySelector('.badge-feedback')) {
                    const badge = document.createElement('span');
                    badge.className = 'text-rose-600 font-bold mr-2 badge-feedback';
                    badge.textContent = '✗ שגוי (נסו שוב)';
                    btn.appendChild(badge);
                }
            }
        }
    </script>
</head>
'@
    $c8 = $c8.Substring(0, $mHoc.Index) + $newHoc + $c8.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated."
} else {
    Write-Error "handleOptionClick pattern not matched in Chapter 8!"
}

# 4. Inject Welcome Boxes into Tabs 8.1 to 8.6 (from 6 down to 1)
Write-Host "Step 4: Injecting Welcome Boxes..."
for ($t = 6; $t -ge 1; $t--) {
    $wbPath = "scratch/ch8_wb$t.html"
    $wbContent = "`n" + [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8) + "`n"
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c8, $bannerPattern)
    if ($mBanner.Success) {
        $insertPos = $mBanner.Index + $mBanner.Length
        $c8 = $c8.Substring(0, $insertPos) + $wbContent + $c8.Substring($insertPos)
        Write-Host "Welcome Box injected into Tab $t."
    } else {
        Write-Error "Could not find banner for tab-$t"
    }
}

# 5. Inject Questions into each tab's repo (from 6 down to 1)
Write-Host "Step 5: Injecting Questions..."
for ($t = 6; $t -ge 1; $t--) {
    $addPath = "scratch/ch8_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $splitIdx = $addText.IndexOf($splitMarker)
    if ($splitIdx -lt 0) { $splitIdx = $addText.IndexOf('class="mcq-card') }
    
    $openContent = "`n" + $addText.Substring(0, $splitIdx).Trim() + "`n"
    $mcqContent = "`n" + $addText.Substring($splitIdx).Trim() + "`n"
    
    # 5a. Insert into MCQ repo
    $idxMcq = $c8.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $idxNextOpen = if ($t -lt 6) { $c8.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { $c8.IndexOf('</div><!-- /questions-repo -->') }
    $chunkMcq = $c8.Substring($idxMcq, $idxNextOpen - $idxMcq)
    $lastDivMcq = $chunkMcq.LastIndexOf('</div>')
    $insertPosMcq = $idxMcq + $lastDivMcq
    $c8 = $c8.Substring(0, $insertPosMcq) + $mcqContent + $c8.Substring($insertPosMcq)
    Write-Host "MCQ questions injected into Tab $t."
    
    # 5b. Insert into Open repo
    $idxOpen = $c8.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcqNow = $c8.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $chunkOpen = $c8.Substring($idxOpen, $idxMcqNow - $idxOpen)
    $lastDivOpen = $chunkOpen.LastIndexOf('</div>')
    $insertPosOpen = $idxOpen + $lastDivOpen
    $c8 = $c8.Substring(0, $insertPosOpen) + $openContent + $c8.Substring($insertPosOpen)
    Write-Host "Open questions injected into Tab $t."
}

# Save updated chapter_8.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_8.html', $c8, $utf8NoBom)
Write-Host "Chapter 8 upgrade completed successfully! Size: $([math]::Round($c8.Length / 1KB, 1)) KB"
