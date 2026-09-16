# Pure ASCII PowerShell Script for Chapter 7 upgrades
$ErrorActionPreference = 'Stop'

Write-Host "Reading chapter_7.html..."
$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c7 = $c7.Replace('<script src="theme-manager.js"></script>', '')
Write-Host "theme-manager.js references removed."

# 2. Add Tab 6 sidebar questions button
$tab6BtnFile = "scratch/ch7_tab6_sidebar_btn.html"
$newTab6Btn = [System.IO.File]::ReadAllText($tab6BtnFile, [System.Text.Encoding]::UTF8)
$oldTab6Pattern = '(?s)<!-- Tab 6: Summary & Master Cheat Sheet -->.*?</div>\s*</div>\s*</div>'
$mOldTab6 = [regex]::Match($c7, $oldTab6Pattern)
if ($mOldTab6.Success) {
    if (-not $mOldTab6.Value.Contains('showQuestions(''tab-6''')) {
        $c7 = $c7.Substring(0, $mOldTab6.Index) + $newTab6Btn + "`n        </div>" + $c7.Substring($mOldTab6.Index + $mOldTab6.Length)
        Write-Host "Tab 6 sidebar button updated with question trigger."
    } else {
        Write-Host "Tab 6 sidebar button already has question trigger."
    }
}

# 3. Relocate ch7-svg-tab1
$svgTab1Pattern = '(?s)<div id="ch7-svg-tab1".*?</div>\s*</div>\s*</div>'
$mSvg = [regex]::Match($c7, $svgTab1Pattern)
$svgBlock = ""
if ($mSvg.Success) {
    $svgBlock = $mSvg.Value
    $c7 = $c7.Remove($mSvg.Index, $mSvg.Length)
    Write-Host "ch7-svg-tab1 extracted from pre-banner position."
}

# 4. Inject Welcome Boxes
# Tab 1
$wb1 = [System.IO.File]::ReadAllText('scratch/ch7_wb1.html', [System.Text.Encoding]::UTF8)
$tab1Marker = '<!-- Section 1: The Core Exercise Presentation -->'
if ($c7.Contains($tab1Marker) -and -not $c7.Contains('ch7_wb1')) {
    $c7 = $c7.Replace($tab1Marker, "$wb1`n`n$svgBlock`n`n$tab1Marker")
    Write-Host "Tab 1 Welcome Box + SVG injected."
}

# Tabs 2 to 6
for ($t = 2; $t -le 6; $t++) {
    $wbPath = "scratch/ch7_wb$t.html"
    $wbContent = [System.IO.File]::ReadAllText($wbPath, [System.Text.Encoding]::UTF8)
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $mBanner = [regex]::Match($c7, $bannerPattern)
    if ($mBanner.Success) {
        $bannerEnd = $mBanner.Index + $mBanner.Length
        # Check if already injected
        $afterBanner = $c7.Substring($bannerEnd, [math]::Min(200, $c7.Length - $bannerEnd))
        if (-not $afterBanner.Contains('welcome-box')) {
            $c7 = $c7.Insert($bannerEnd, "`n$wbContent`n")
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
    $addPath = "scratch/ch7_add_q$t.html"
    $addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0].Trim()
    $mcqAdd = ($splitMarker + $parts[1]).Trim()

    # Open questions insertion
    $openId = "repo-open-tab-$t"
    $openIdx = $c7.IndexOf("id=""$openId""")
    if ($openIdx -gt 0) {
        # Check if already added
        $sampleCheck = if ($t -eq 6) { "6.7" } else { "$t.7" }
        $searchWindow = $c7.Substring($openIdx, [math]::Min(25000, $c7.Length - $openIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            # Find the closing tag of this container
            # In ch7, repo-open is followed by <!-- === or by the next repo div
            $nextDivider = $c7.IndexOf("<!-- ===", $openIdx)
            if ($nextDivider -gt $openIdx) {
                # Find the last </div> before $nextDivider
                $lastCloseDiv = $c7.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $openIdx) {
                    $c7 = $c7.Insert($lastCloseDiv, "`n$openAdd`n")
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
    $mcqIdx = $c7.IndexOf("id=""$mcqId""")
    if ($mcqIdx -gt 0) {
        $sampleCheck = if ($t -eq 6) { "6.7" } else { "$t.7" }
        $searchWindow = $c7.Substring($mcqIdx, [math]::Min(35000, $c7.Length - $mcqIdx))
        if (-not $searchWindow.Contains($sampleCheck)) {
            # Find the next boundary (either <!-- === or /questions-repo)
            $nextDivider = $c7.IndexOf("<!-- ===", $mcqIdx)
            if ($nextDivider -lt 0) {
                $nextDivider = $c7.IndexOf("<!-- /questions-repo -->", $mcqIdx)
            }
            if ($nextDivider -gt $mcqIdx) {
                $lastCloseDiv = $c7.LastIndexOf("</div>", $nextDivider)
                if ($lastCloseDiv -gt $mcqIdx) {
                    $c7 = $c7.Insert($lastCloseDiv, "`n$mcqAdd`n")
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

# 6. Update handleOptionClick function
$hocOldPattern = '(?s)function handleOptionClick\(btn, isCorrect, questionId\)\s*\{.*?window\.showTab = showTab;'
$mHoc = [regex]::Match($c7, $hocOldPattern)
if ($mHoc.Success) {
    $hocNew = @'
function handleOptionClick(btn, isCorrect, questionId) {
            const parent = btn.closest('.mcq-card');
            if (!parent) return;

            if (isCorrect) {
                const allBtns = parent.querySelectorAll('.mcq-option-btn');
                allBtns.forEach(b => b.disabled = true);
                btn.classList.add('correct-opt');
                if (!btn.querySelector('.badge-feedback')) {
                    const badge = document.createElement('span');
                    badge.className = 'text-emerald-600 font-black text-sm mr-2 badge-feedback';
                    badge.textContent = '✓ נכון!';
                    btn.appendChild(badge);
                }

                const explanation = parent.querySelector('.mcq-explanation');
                if (explanation) {
                    explanation.open = true;
                    if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
                        MathJax.typesetPromise([explanation]).catch(e => console.error(e));
                    }
                }
            } else {
                btn.disabled = true;
                btn.classList.add('wrong-opt');
                if (!btn.querySelector('.badge-feedback')) {
                    const badge = document.createElement('span');
                    badge.className = 'text-rose-600 font-black text-sm mr-2 badge-feedback';
                    badge.textContent = '✗ שגוי (נסו שוב)';
                    btn.appendChild(badge);
                }
            }
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeQuestionsModal();
            }
        });

        window.showTab = showTab;
'@
    $c7 = $c7.Substring(0, $mHoc.Index) + $hocNew + $c7.Substring($mHoc.Index + $mHoc.Length)
    Write-Host "handleOptionClick updated for interactive retries."
}

# Save updated chapter_7.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_7.html', $c7, $utf8NoBom)
Write-Host "Chapter 7 upgrade completed successfully! File size: $([math]::Round($c7.Length / 1KB, 1)) KB"
