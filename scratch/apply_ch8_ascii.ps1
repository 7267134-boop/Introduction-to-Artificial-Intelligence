# Pure ASCII PowerShell Script for Chapter 8 upgrades
$ErrorActionPreference = 'Stop'

Write-Host "Creating backup chapter_8.html.bak..."
Copy-Item "chapter_8.html" "chapter_8.html.bak" -Force

Write-Host "Reading chapter_8.html..."
$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c8 = $c8.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js removed."

# 2. Fix Layout (remove fixed from aside and mr-80 from main)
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
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?window\.showTab = showTab;'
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
                    b.classList.remove('hover:bg-slate-50', 'hover:border-slate-300');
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

        window.showTab = showTab;
'@
    $c8 = $c8.Substring(0, $mHoc.Index) + $newHoc + $c8.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated for retries."
}

# 4. Inject Welcome Boxes into Tabs 8.1 to 8.6
for ($t = 1; $t -le 6; $t++) {
    $wbPath = "scratch/ch8_wb$t.html"
    $wbContent = [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8)
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c8, $bannerPattern)
    if ($mBanner.Success) {
        $bannerEnd = $mBanner.Index + $mBanner.Length
        $afterBanner = $c8.Substring($bannerEnd, [math]::Min(200, $c8.Length - $bannerEnd))
        if (-not $afterBanner.Contains('welcome-box')) {
            $c8 = $c8.Insert($bannerEnd, "`n$wbContent`n")
            Write-Host "Tab $t Welcome Box injected."
        } else {
            Write-Host "Tab $t Welcome Box already exists."
        }
    } else {
        Write-Warning "Could not find banner for tab-$t"
    }
}

# 5. Inject Question Additions
for ($t = 1; $t -le 6; $t++) {
    $addPath = "scratch/ch8_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0].Trim()
    $mcqAdd = ($splitMarker + $parts[1]).Trim()

    # Open questions insertion
    $openId = "repo-open-tab-$t"
    $openIdx = $c8.IndexOf("id=""$openId""")
    if ($openIdx -gt 0) {
        $sampleCheck = "$t.7:"
        $searchWindow = $c8.Substring($openIdx, [math]::Min(35000, $c8.Length - $openIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            $nextDivider = $c8.IndexOf("<!-- ===", $openIdx)
            if ($nextDivider -lt 0) {
                $nextDivider = $c8.IndexOf("</div><!-- /questions-repo -->", $openIdx)
            }
            if ($nextDivider -gt $openIdx) {
                $lastCloseDiv = $c8.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $openIdx) {
                    $c8 = $c8.Insert($lastCloseDiv, "`n$openAdd`n")
                    Write-Host "Open questions appended to $openId."
                }
            }
        } else {
            Write-Host "$openId already contains additional questions."
        }
    } else {
        Write-Warning "Could not locate $openId"
    }

    # MCQ questions insertion
    $mcqId = "repo-mcq-tab-$t"
    $mcqIdx = $c8.IndexOf("id=""$mcqId""")
    if ($mcqIdx -gt 0) {
        $sampleCheck = "mcq-$t-7"
        $searchWindow = $c8.Substring($mcqIdx, [math]::Min(35000, $c8.Length - $mcqIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            $nextDivider = $c8.IndexOf("<!-- ===", $mcqIdx)
            if ($nextDivider -lt 0) {
                $nextDivider = $c8.IndexOf("<!-- /questions-repo -->", $mcqIdx)
            }
            if ($nextDivider -lt 0) {
                $nextDivider = $c8.IndexOf("</div><!-- /questions-repo -->", $mcqIdx)
            }
            if ($nextDivider -gt $mcqIdx) {
                $lastCloseDiv = $c8.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $mcqIdx) {
                    $c8 = $c8.Insert($lastCloseDiv, "`n$mcqAdd`n")
                    Write-Host "MCQs appended to $mcqId."
                }
            }
        } else {
            Write-Host "$mcqId already contains additional MCQs."
        }
    } else {
        Write-Warning "Could not locate $mcqId"
    }
}

# Save updated chapter_8.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_8.html', $c8, $utf8NoBom)
Write-Host "Chapter 8 upgrade completed successfully! File size: $([math]::Round($c8.Length / 1KB, 1)) KB"
