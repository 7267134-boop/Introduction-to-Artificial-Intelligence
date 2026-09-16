# Master Build Script for Chapter 7 - 100% Surgical & Mathematically Precise
$ErrorActionPreference = 'Stop'

Write-Host "Reading pristine chapter_7.html..."
$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js
Write-Host "Step 1: Removing theme-manager.js..."
$tmCountBefore = [regex]::Matches($c7, 'theme-manager\.js').Count
Write-Host "theme-manager.js before: $tmCountBefore"
$c7 = $c7.Replace('<script src="theme-manager.js"></script>', '')
$c7 = [regex]::Replace($c7, '<!--\s*Theme Manager[^-]*-->\s*<script src="theme-manager\.js"></script>', '')
$tmCountAfter = [regex]::Matches($c7, 'theme-manager\.js').Count
Write-Host "theme-manager.js after: $tmCountAfter"

# 2. Update handleOptionClick to gold standard interactive retry
Write-Host "Step 2: Updating handleOptionClick..."
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?</script>\s*</head>'
$mHoc = [regex]::Match($c7, $oldHocPattern)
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
    $c7 = $c7.Substring(0, $mHoc.Index) + $newHoc + $c7.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated successfully."
} else {
    Write-Error "handleOptionClick pattern not found!"
}

# 3. Add question button to Tab 6 in sidebar
Write-Host "Step 3: Adding question button to Tab 6 in sidebar..."
$oldTab6Btn = @'
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
'@
$newTab6Btn = @'
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
                    <span>📚 7.6 צ'יט-שיט מאסטר, מילון מונחים וגשר</span>
                </button>
                <button onclick="showQuestions('tab-6', '7.6 צ\'יט-שיט מאסטר, מילון מונחים וגשר', event)"
                    class="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-slate-800/90 hover:bg-blue-600 text-slate-400 group-hover/nav:text-slate-200 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-slate-700/60 shadow-sm cursor-pointer z-10"
                    title="שאלות ותרגול יחידה 7.6">
                    ❓
                </button>
            </div>
'@
$idxTab6Sidebar = $c7.IndexOf($oldTab6Btn)
if ($idxTab6Sidebar -ge 0) {
    # find where this div closes
    $idxDivClose = $c7.IndexOf('</div>', $idxTab6Sidebar)
    $idxDivClose = $c7.IndexOf('</div>', $idxDivClose + 6) # second </div>
    $c7 = $c7.Substring(0, $idxTab6Sidebar) + $newTab6Btn + $c7.Substring($idxDivClose + 6)
    Write-Host "Tab 6 question button added in sidebar."
} else {
    Write-Host "Warning: oldTab6Btn pattern not found directly, checking fallback..."
    $mTab6Group = [regex]::Match($c7, '(?s)<div class="relative group/nav mb-1">\s*<button onclick="showTab\(''tab-6''\)"[^>]*>.*?</button>\s*</div>')
    if ($mTab6Group.Success) {
        $c7 = $c7.Substring(0, $mTab6Group.Index) + $newTab6Btn + $c7.Substring($mTab6Group.Index + $mTab6Group.Length)
        Write-Host "Tab 6 question button added via regex fallback."
    } else {
        Write-Error "Could not find Tab 6 sidebar block!"
    }
}

# 4. Inject Welcome Boxes into Tabs 1 to 6 (from 6 down to 1)
Write-Host "Step 4: Injecting Welcome Boxes..."
for ($t = 6; $t -ge 1; $t--) {
    $wbFile = "scratch/ch7_wb$t.html"
    $wbContent = "`n" + [System.IO.File]::ReadAllText($wbFile, [System.Text.Encoding]::UTF8) + "`n"
    
    $secIdx = $c7.IndexOf("<section id=`"tab-$t`"")
    $nextSecIdx = if ($t -lt 6) { $c7.IndexOf("<section id=`"tab-$($t+1)`"") } else { $c7.IndexOf('id="questions-repo"') }
    $chunk = $c7.Substring($secIdx, $nextSecIdx - $secIdx)
    
    $mBanner = [regex]::Match($chunk, '(?s)<!--\s*Unit Hero Banner\s*-->.*?</div>\s*</div>')
    if (-not $mBanner.Success) {
        $mBanner = [regex]::Match($chunk, '(?s)<div class="[^"]*bg-gradient-to-r from-slate-900.*?</div>\s*</div>')
    }
    
    if ($mBanner.Success) {
        $insertPos = $secIdx + $mBanner.Index + $mBanner.Length
        $c7 = $c7.Substring(0, $insertPos) + $wbContent + $c7.Substring($insertPos)
        Write-Host "Welcome Box injected into Tab $t."
    } else {
        Write-Error "Hero Banner not found in Tab $t!"
    }
}

# 5. Inject Questions into each tab's repo (from 6 down to 1)
Write-Host "Step 5: Injecting Questions..."
for ($t = 6; $t -ge 1; $t--) {
    $qFile = "scratch/ch7_add_q$t.html"
    $qText = [System.IO.File]::ReadAllText($qFile, [System.Text.Encoding]::UTF8)
    
    $splitIdx = $qText.IndexOf("<!-- Additional MCQs Tab 7.$t")
    if ($splitIdx -lt 0) {
        $splitIdx = $qText.IndexOf('class="mcq-card')
    }
    $openContent = "`n" + $qText.Substring(0, $splitIdx).Trim() + "`n"
    $mcqContent = "`n" + $qText.Substring($splitIdx).Trim() + "`n"
    
    # 5a. Insert into MCQ repo
    $idxMcq = $c7.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $idxNextOpen = if ($t -lt 6) { $c7.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { $c7.IndexOf('</div><!-- /questions-repo -->') }
    $chunkMcq = $c7.Substring($idxMcq, $idxNextOpen - $idxMcq)
    $lastDivMcq = $chunkMcq.LastIndexOf('</div>')
    $insertPosMcq = $idxMcq + $lastDivMcq
    $c7 = $c7.Substring(0, $insertPosMcq) + $mcqContent + $c7.Substring($insertPosMcq)
    Write-Host "MCQ questions injected into Tab $t."
    
    # 5b. Insert into Open repo
    $idxOpen = $c7.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcqNow = $c7.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $chunkOpen = $c7.Substring($idxOpen, $idxMcqNow - $idxOpen)
    $lastDivOpen = $chunkOpen.LastIndexOf('</div>')
    $insertPosOpen = $idxOpen + $lastDivOpen
    $c7 = $c7.Substring(0, $insertPosOpen) + $openContent + $c7.Substring($insertPosOpen)
    Write-Host "Open questions injected into Tab $t."
}

# Write back to chapter_7.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_7.html', $c7, $utf8NoBom)
Write-Host "chapter_7.html successfully written! Size: $([math]::Round($c7.Length / 1KB, 1)) KB"
