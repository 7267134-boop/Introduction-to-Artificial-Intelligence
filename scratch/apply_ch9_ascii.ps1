# Pure ASCII PowerShell Script for Chapter 9 upgrades
$ErrorActionPreference = 'Stop'

Write-Host "Creating backup chapter_9.html.bak..."
Copy-Item "chapter_9.html" "chapter_9.html.bak" -Force

Write-Host "Reading chapter_9.html..."
$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c9 = $c9.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js removed."

# 2. Update handleOptionClick for interactive retries
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?window\.showTab = showTab;'
$mHoc = [regex]::Match($c9, $oldHocPattern)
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

        window.showTab = showTab;
'@
    $c9 = $c9.Substring(0, $mHoc.Index) + $newHoc + $c9.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated for retries."
} else {
    Write-Warning "Could not find old handleOptionClick pattern!"
}

# 3. Inject Welcome Boxes into Tabs 9.1 to 9.6
for ($t = 1; $t -le 6; $t++) {
    $wbPath = "scratch/ch9_wb$t.html"
    $wbContent = [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8)
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c9, $bannerPattern)
    if ($mBanner.Success) {
        $bannerEnd = $mBanner.Index + $mBanner.Length
        $afterBanner = $c9.Substring($bannerEnd, [math]::Min(200, $c9.Length - $bannerEnd))
        if (-not $afterBanner.Contains('welcome-box')) {
            $c9 = $c9.Insert($bannerEnd, "`n$wbContent`n")
            Write-Host "Tab $t Welcome Box injected."
        } else {
            Write-Host "Tab $t Welcome Box already exists."
        }
    } else {
        Write-Warning "Could not find banner for tab-$t"
    }
}

# 4. Inject Question Additions into Repos
for ($t = 1; $t -le 6; $t++) {
    $addPath = "scratch/ch9_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0].Trim()
    $mcqAdd = ($splitMarker + $parts[1]).Trim()

    # Open questions insertion into repo-open-tab-$t
    $openId = "repo-open-tab-$t"
    $mcqId = "repo-mcq-tab-$t"
    $openIdx = $c9.IndexOf("id=""$openId""")
    $mcqIdx = $c9.IndexOf("id=""$mcqId""")

    if ($openIdx -gt 0 -and $mcqIdx -gt $openIdx) {
        $sampleCheck = "$t.7:"
        if ($t -eq 6) { $sampleCheck = "6.3:" }
        $searchWindow = $c9.Substring($openIdx, [math]::Min(35000, $c9.Length - $openIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            # Find the closing </div> of repo-open-tab-$t right before repo-mcq-tab-$t
            $lastCloseDiv = $c9.LastIndexOf("</div>", $mcqIdx)
            if ($lastCloseDiv -gt $openIdx) {
                $c9 = $c9.Insert($lastCloseDiv, "`n$openAdd`n")
                Write-Host "Tab $t Open questions injected."
            } else {
                Write-Warning "Could not find closing div for repo-open-tab-$t"
            }
        } else {
            Write-Host "Tab $t Open questions already injected."
        }
    }

    # MCQ questions insertion into repo-mcq-tab-$t
    $mcqIdx = $c9.IndexOf("id=""$mcqId""")
    if ($mcqIdx -gt 0) {
        $sampleMcqCheck = "mcq-$t-7"
        if ($t -eq 6) { $sampleMcqCheck = "mcq-6-3" }
        $searchWindow = $c9.Substring($mcqIdx, [math]::Min(35000, $c9.Length - $mcqIdx))
        if (-not $searchWindow.Contains($sampleMcqCheck)) {
            $nextDivider = -1
            if ($t -lt 6) {
                $nextOpenId = "repo-open-tab-" + ($t + 1)
                $nextOpenIdx = $c9.IndexOf("id=""$nextOpenId""")
                if ($nextOpenIdx -gt $mcqIdx) {
                    $nextDivider = $nextOpenIdx
                } else {
                    $nextDivider = $c9.IndexOf("<!-- ===", $mcqIdx)
                }
            } else {
                $nextDivider = $c9.IndexOf("</div><!-- /questions-repo -->", $mcqIdx)
            }

            if ($nextDivider -gt $mcqIdx) {
                $lastCloseDiv = $c9.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $mcqIdx) {
                    $c9 = $c9.Insert($lastCloseDiv, "`n$mcqAdd`n")
                    Write-Host "Tab $t MCQ questions injected."
                } else {
                    Write-Warning "Could not find closing div for repo-mcq-tab-$t"
                }
            } else {
                Write-Warning "Could not find next divider for repo-mcq-tab-$t"
            }
        } else {
            Write-Host "Tab $t MCQ questions already injected."
        }
    }
}

# 5. Write upgraded chapter_9.html
Write-Host "Writing updated chapter_9.html..."
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_9.html', $c9, $utf8NoBom)
Write-Host "Chapter 9 upgrades successfully applied!"
