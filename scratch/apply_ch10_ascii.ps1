# Pure ASCII PowerShell Script for Chapter 10 upgrades
$ErrorActionPreference = 'Stop'

Write-Host "Creating backup chapter_10.html.bak..."
Copy-Item "chapter_10.html" "chapter_10.html.bak" -Force

Write-Host "Reading chapter_10.html..."
$c10 = [System.IO.File]::ReadAllText('chapter_10.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c10 = $c10.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js removed."

# 2. Update handleOptionClick for interactive retries
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?window\.showTab = showTab;'
$mHoc = [regex]::Match($c10, $oldHocPattern)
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
    $c10 = $c10.Substring(0, $mHoc.Index) + $newHoc + $c10.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated for retries."
} else {
    Write-Warning "Could not find old handleOptionClick pattern!"
}

# 3. Inject Welcome Boxes into Tabs 10.1 to 10.6
for ($t = 1; $t -le 6; $t++) {
    $wbPath = "scratch/ch10_wb$t.html"
    $wbContent = [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8)
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c10, $bannerPattern)
    if ($mBanner.Success) {
        $bannerEnd = $mBanner.Index + $mBanner.Length
        $afterBanner = $c10.Substring($bannerEnd, [math]::Min(200, $c10.Length - $bannerEnd))
        if (-not $afterBanner.Contains('welcome-box')) {
            $c10 = $c10.Insert($bannerEnd, "`n$wbContent`n")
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
    $addPath = "scratch/ch10_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0].Trim()
    $mcqAdd = ($splitMarker + $parts[1]).Trim()

    # Open questions insertion into repo-open-tab-$t
    $openId = "repo-open-tab-$t"
    $mcqId = "repo-mcq-tab-$t"
    $openIdx = $c10.IndexOf("id=""$openId""")
    $mcqIdx = $c10.IndexOf("id=""$mcqId""")

    if ($openIdx -gt 0 -and $mcqIdx -gt $openIdx) {
        $sampleCheck = "$t.6:"
        if ($t -eq 6) { $sampleCheck = "6.2:" }
        $searchWindow = $c10.Substring($openIdx, [math]::Min(35000, $c10.Length - $openIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            # Find the closing </div> of repo-open-tab-$t right before repo-mcq-tab-$t
            $lastCloseDiv = $c10.LastIndexOf("</div>", $mcqIdx)
            if ($lastCloseDiv -gt $openIdx) {
                $c10 = $c10.Insert($lastCloseDiv, "`n$openAdd`n")
                Write-Host "Tab $t Open questions injected."
            } else {
                Write-Warning "Could not find closing div for repo-open-tab-$t"
            }
        } else {
            Write-Host "Tab $t Open questions already injected."
        }
    }

    # MCQ questions insertion into repo-mcq-tab-$t
    $mcqIdx = $c10.IndexOf("id=""$mcqId""")
    if ($mcqIdx -gt 0) {
        $sampleMcqCheck = "mcq-$t-6"
        if ($t -eq 6) { $sampleMcqCheck = "6.2:" }
        $searchWindow = $c10.Substring($mcqIdx, [math]::Min(35000, $c10.Length - $mcqIdx))
        if (-not $searchWindow.Contains($sampleMcqCheck)) {
            $nextDivider = -1
            if ($t -lt 6) {
                $nextOpenId = "repo-open-tab-" + ($t + 1)
                $nextOpenIdx = $c10.IndexOf("id=""$nextOpenId""")
                if ($nextOpenIdx -gt $mcqIdx) {
                    $nextDivider = $nextOpenIdx
                } else {
                    $nextDivider = $c10.IndexOf("<!-- ===", $mcqIdx)
                }
            } else {
                $nextDivider = $c10.IndexOf("</div><!-- /questions-repo -->", $mcqIdx)
            }

            if ($nextDivider -gt $mcqIdx) {
                $lastCloseDiv = $c10.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $mcqIdx) {
                    $c10 = $c10.Insert($lastCloseDiv, "`n$mcqAdd`n")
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

# 5. Write upgraded chapter_10.html
Write-Host "Writing updated chapter_10.html..."
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_10.html', $c10, $utf8NoBom)
Write-Host "Chapter 10 upgrades successfully applied!"
