# Pure ASCII PowerShell Script for Chapter 11 upgrades
$ErrorActionPreference = 'Stop'

Write-Host "Creating backup chapter_11.html.bak..."
Copy-Item "chapter_11.html" "chapter_11.html.bak" -Force

Write-Host "Reading chapter_11.html..."
$c11 = [System.IO.File]::ReadAllText('chapter_11.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c11 = $c11.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js removed."

# 2. Update handleOptionClick for interactive retries
$oldHocPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?\n        \}\n\n        // Close modal on Escape key'
$mHoc = [regex]::Match($c11, $oldHocPattern)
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

        // Close modal on Escape key
'@
    $c11 = $c11.Substring(0, $mHoc.Index) + $newHoc + $c11.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated for retries."
} else {
    Write-Warning "Could not find old handleOptionClick pattern!"
}

# 3. Inject Welcome Boxes into Tabs 11.1 to 11.6
for ($t = 1; $t -le 6; $t++) {
    $wbPath = "scratch/ch11_wb$t.html"
    $wbContent = [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8)
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c11, $bannerPattern)
    if ($mBanner.Success) {
        $bannerEnd = $mBanner.Index + $mBanner.Length
        $afterBanner = $c11.Substring($bannerEnd, [math]::Min(200, $c11.Length - $bannerEnd))
        if (-not $afterBanner.Contains('welcome-box')) {
            $c11 = $c11.Insert($bannerEnd, "`n$wbContent`n")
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
    $addPath = "scratch/ch11_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0].Trim()
    $mcqAdd = ($splitMarker + $parts[1]).Trim()

    # Open questions insertion into repo-open-tab-$t
    $openId = "repo-open-tab-$t"
    $mcqId = "repo-mcq-tab-$t"
    $openIdx = $c11.IndexOf("id=""$openId""")
    $mcqIdx = $c11.IndexOf("id=""$mcqId""")

    if ($openIdx -gt 0 -and $mcqIdx -gt $openIdx) {
        $sampleCheck = "$t.6:"
        $searchWindow = $c11.Substring($openIdx, [math]::Min(35000, $c11.Length - $openIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            # Find the closing </div> of repo-open-tab-$t right before repo-mcq-tab-$t
            $lastCloseDiv = $c11.LastIndexOf("</div>", $mcqIdx)
            if ($lastCloseDiv -gt $openIdx) {
                $c11 = $c11.Insert($lastCloseDiv, "`n$openAdd`n")
                Write-Host "Tab $t Open questions injected."
            } else {
                Write-Warning "Could not find closing div for repo-open-tab-$t"
            }
        } else {
            Write-Host "Tab $t Open questions already injected."
        }
    }

    # MCQ questions insertion into repo-mcq-tab-$t
    $mcqIdx = $c11.IndexOf("id=""$mcqId""")
    if ($mcqIdx -gt 0) {
        $sampleMcqCheck = "q$t" + "_6"
        $searchWindow = $c11.Substring($mcqIdx, [math]::Min(35000, $c11.Length - $mcqIdx))
        if (-not $searchWindow.Contains($sampleMcqCheck)) {
            $nextDivider = -1
            if ($t -lt 6) {
                $nextOpenId = "repo-open-tab-" + ($t + 1)
                $nextOpenIdx = $c11.IndexOf("id=""$nextOpenId""")
                if ($nextOpenIdx -gt $mcqIdx) {
                    $nextDivider = $nextOpenIdx
                } else {
                    $nextDivider = $c11.IndexOf("<!-- ===", $mcqIdx)
                }
            } else {
                $nextDivider = $c11.IndexOf("</div><!-- /questions-repo -->", $mcqIdx)
            }

            if ($nextDivider -gt $mcqIdx) {
                $lastCloseDiv = $c11.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $mcqIdx) {
                    $c11 = $c11.Insert($lastCloseDiv, "`n$mcqAdd`n")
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

# 5. Write upgraded chapter_11.html
Write-Host "Writing updated chapter_11.html..."
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_11.html', $c11, $utf8NoBom)
Write-Host "Chapter 11 upgrades successfully applied!"
