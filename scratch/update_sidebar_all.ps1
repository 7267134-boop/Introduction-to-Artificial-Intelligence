[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$descriptions = @{
    1 = "פרק 1: יסודות, סוכנים ואלגוריתמי חיפוש. הגדרת בינה מלאכותית ומבחן טיורינג, סוכנים רציונליים וסביבות PEAS, לצד אסטרטגיות חיפוש עיוור במרחב מצבים (BFS, DFS, UCS, DLS, IDDFS) והיוריסטיקות."
    2 = "פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי. התעמקות באלגוריתם A*, תנאי קבילות ומונוטוניות לאופטימליות, השוואת אלגוריתמי גרף, ושיטות חיפוש מקומי ומטא-היוריסטיקות."
    3 = "פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים. אלגוריתמים גנטיים, טופולוגיות תועלת, אלגוריתם Minimax למשחקי סכום אפס, וגיזום אלפא-בטא (α-β Pruning) לייעול עצי משחק."
    4 = "פרק 4: חיפוש יריבותי מתקדם ובעיות סיפוק אילוצים (CSPs). משחקי סיכוי ומקריות (Expectiminimax), מידול בעיות אילוצים, אלגוריתם Backtracking, שיטות סינון Forward Checking ו-AC-3, והיוריסטיקות MRV/LCV."
    5 = "פרק 5: הרחבות מתקדמות בסיפוק אילוצים וחיפוש מקומי. אלגוריתם Min-Conflicts, מבני גרף מיוחדים, Tree-CSP, אלגוריתמי כיוון ופתרון בעיות אילוצים מורכבות במרחבי מצבים."
    6 = "פרק 6: לוגיקה וסוכנים מבוססי ידע. תחשיב הפסוקים (Propositional Logic), שקילויות לוגיות וטבלאות אמת, אלגוריתמי הסקה, מודלים, הוכחה ברזולוציה ואלגוריתמי שביעות רצון (DPLL, WalkSAT)."
    7 = "פרק 7: תרגול מעמיק בלוגיקה פורמלית. תחשיב היחסים מסדר ראשון (First-Order Logic), כמתים, האחדה (Unification), כללי היסק מתקדמים ופתרון בעיות מבחן מורכבות בהוכחה פורמלית."
    8 = "פרק 8: כימות אי-ודאות ויסודות ההסתברות. מרחבי מדגם, משתנים מקריים, הסתברות מותנית, כלל בייס, אי-תלות ואי-תלות מותנית, ומבוא למבנה רשתות בייסיאניות וטבלאות CPT."
    9 = "פרק 9: רשתות בייסיאניות: ייצוג, הסקה ואי-תלות מתקדמת. ניתוח חסימת מסלולים אקטיביים (D-Separation), אלגוריתמי הסקה מדויקת (Variable Elimination) והסקה מקורבת בדגימות MCMC."
    10 = "פרק 10: תהליכי החלטה מרקוביים (MDP) ולמידת חיזוק. משוואות בלמן (Bellman Equations), תהליכי איטרציית ערך (Value Iteration) ואיטרציית מדיניות (Policy Iteration), ומודלים סטוכסטיים."
    11 = "פרק 11: למידה מונחית ועצי החלטה. עקרונות למידת מכונה, מדדי אנטרופיה ורווח מידע (Information Gain), אלגוריתם ID3 לבניית עצי החלטה, הימנעות מהתאמת יתר (Overfitting) וגיזום."
}

function Update-ChapterHtml($chNum) {
    $filePath = "chapter_$chNum.html"
    if (-not (Test-Path $filePath)) {
        Write-Warning "File $filePath not found."
        return
    }

    Write-Host "Processing Chapter $chNum ($filePath)..." -ForegroundColor Cyan
    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

    # 1. Update CSS styles for sidebar
    # We replace from `#sidebar-toggle-btn` to before `.concept-box`
    $cssPattern = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*\/\*\s*Callout|\s*\.concept-box)'
    $hasSilverWaves = $content.Contains('@keyframes silver-waves')
    
    $silverWavesBlock = if (-not $hasSilverWaves) {
@"
        /* Animations for Sidebar Mesh & Shimmer (Inspired by 'Other Courses' button) */
        @keyframes silver-waves {
            0% { background-position: 200% center; }
            100% { background-position: -200% center; }
        }

        .silver-waves-bg {
            background: linear-gradient(105deg,
                transparent 20%, rgba(255, 255, 255, 0.35) 25%, transparent 30%,
                rgba(255, 255, 255, 0.75) 45%, rgba(255, 255, 255, 0.35) 50%,
                transparent 55%, rgba(255, 255, 255, 0.25) 70%, transparent 75%);
            background-size: 200% 100%;
            animation: silver-waves 3.5s linear infinite;
        }

"@
    } else {
        # make sure .silver-waves-bg exists
        if (-not $content.Contains('.silver-waves-bg')) {
@"
        .silver-waves-bg {
            background: linear-gradient(105deg,
                transparent 20%, rgba(255, 255, 255, 0.35) 25%, transparent 30%,
                rgba(255, 255, 255, 0.75) 45%, rgba(255, 255, 255, 0.35) 50%,
                transparent 55%, rgba(255, 255, 255, 0.25) 70%, transparent 75%);
            background-size: 200% 100%;
            animation: silver-waves 3.5s linear infinite;
        }

"@
        } else { "" }
    }

    $replacementCss = @"
$silverWavesBlock        @keyframes warm-ambient-shift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
        }

        .sidebar-animated-mesh {
            background: linear-gradient(135deg, #fffdf8 0%, #fef8ec 25%, #fff2e0 50%, #fef5e7 75%, #fffbf2 100%);
            background-size: 250% 250%;
            animation: warm-ambient-shift 12s ease infinite;
        }

        /* Sidebar Toggle Flap */
        #sidebar-toggle-btn {
            position: fixed;
            top: 50%;
            transform: translateY(-50%);
            z-index: 45;
            width: 1.6rem;
            height: 4.2rem;
            background: linear-gradient(135deg, #fffdf8, #fef3c7);
            color: #d97706;
            border-radius: 0.6rem 0 0 0.6rem;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: -3px 0 10px rgba(217, 119, 6, 0.15);
            transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s, color 0.2s;
            border: 1px solid #fcd34d;
            border-right: none;
        }
        #sidebar-toggle-btn:hover {
            background: linear-gradient(135deg, #fef3c7, #fed7aa);
            color: #b45309;
        }
        body:not(.sidebar-collapsed) #sidebar-toggle-btn {
            right: 20rem;
        }
        body.sidebar-collapsed #sidebar-toggle-btn {
            right: 0;
            border-right: 1px solid #fcd34d;
            border-radius: 0.6rem 0 0 0.6rem;
        }
        body:not(.sidebar-collapsed) #sidebar-toggle-icon {
            transform: rotate(180deg);
        }
        #sidebar-toggle-icon {
            transition: transform 0.3s ease;
        }

        /* Sidebar Nav Buttons & Warm Theme */
        .warm-scroll::-webkit-scrollbar {
            width: 5px;
        }
        .warm-scroll::-webkit-scrollbar-track {
            background: transparent;
        }
        .warm-scroll::-webkit-scrollbar-thumb {
            background: #fde68a;
            border-radius: 9999px;
        }
        .warm-scroll::-webkit-scrollbar-thumb:hover {
            background: #f59e0b;
        }

        .nav-group-title {
            font-size: 0.72rem;
            font-weight: 800;
            color: #b45309;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            margin-bottom: 0.5rem;
            padding-right: 0.5rem;
        }
        .nav-btn {
            display: flex;
            align-items: center;
            width: 100%;
            text-align: right;
            padding: 0.65rem 0.85rem 0.65rem 2.8rem;
            border-radius: 0.75rem;
            color: #57534e;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            font-size: 0.90rem;
            font-weight: 600;
            background: rgba(255, 255, 255, 0.6);
            backdrop-filter: blur(8px);
            border: 1px solid rgba(251, 191, 36, 0.22);
            position: relative;
        }
        .nav-btn:hover {
            background-color: rgba(254, 243, 199, 0.85);
            color: #9a3412;
            border-color: #fcd34d;
            padding-right: 1.1rem;
            box-shadow: 0 2px 6px rgba(217, 119, 6, 0.08);
        }
        .nav-btn.active-nav {
            background: linear-gradient(135deg, #fed7aa 0%, #fde68a 50%, #fbd38d 100%);
            color: #7c2d12;
            font-weight: 700;
            box-shadow: 0 3px 10px rgba(234, 88, 12, 0.12), 0 1px 3px rgba(245, 158, 11, 0.08);
            border: 1px solid #fcd34d;
            position: relative;
            overflow: hidden;
        }
        .nav-btn.active-nav::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(105deg,
                transparent 20%, rgba(255, 255, 255, 0.6) 40%, transparent 60%);
            background-size: 200% 100%;
            animation: silver-waves 3.5s linear infinite;
            pointer-events: none;
        }
        .nav-btn.active-nav span {
            position: relative;
            z-index: 1;
        }
        .nav-btn.active-nav ~ button.q-btn-hint,
        .active-nav ~ .q-btn-hint {
            background-color: #ffffff !important;
            color: #c2410c !important;
            border-color: #fcd34d !important;
            box-shadow: 0 2px 6px rgba(234, 88, 12, 0.15) !important;
        }

"@

    if ($content -match $cssPattern) {
        $content = [regex]::Replace($content, $cssPattern, $replacementCss, 1)
    }

    # 2. Update <aside ...> tag
    $asidePattern = '(?s)<aside\s+class="w-80\s+bg-darker[^"]*">'
    $newAsideTag = @"
<aside class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden">
        <!-- Ambient Silver Waves Shimmer Layer (Inspired by 'Other Courses' button) -->
        <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-30 z-0"></div>
"@
    if ($content -match $asidePattern) {
        $content = [regex]::Replace($content, $asidePattern, $newAsideTag, 1)
    }

    # 3. Update Sidebar Header
    $desc = $descriptions[$chNum]
    $headerPattern = '(?s)<div class="p-5 border-b border-slate-800/90 bg-darker">\s*<h1 class="text-xl font-black text-white[^>]*>.*?<\/div>'
    $newHeader = @"
<div class="relative z-10 p-4 border-b border-amber-200/70 bg-white/45 backdrop-blur-md">
            <h1 class="text-xl font-black text-stone-900 tracking-tight leading-tight whitespace-nowrap">
                מבוא לבינה <span class="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">מלאכותית</span>
            </h1>
            <p class="text-xs text-stone-600 mt-2 font-medium leading-relaxed">
                $desc
            </p>
        </div>
"@
    if ($content -match $headerPattern) {
        $content = [regex]::Replace($content, $headerPattern, $newHeader, 1)
    }

    # 4. Navigation Links List Container
    $content = $content.Replace('<div class="flex-1 overflow-y-auto dark-scroll p-4 pb-20 space-y-1">', '<div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">')

    # 5. Dividers
    $content = $content.Replace('<hr class="border-slate-800/80 my-3 opacity-60">', '<hr class="border-amber-200/60 my-2.5 opacity-80">')

    # 6. Question buttons
    $oldBtnCls = 'absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-slate-800/90 hover:bg-blue-600 text-slate-400 group-hover/nav:text-slate-200 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-slate-700/60 shadow-sm cursor-pointer z-10'
    $newBtnCls = 'q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10'
    $content = $content.Replace($oldBtnCls, $newBtnCls)

    # 7. Sidebar Footer
    $prevNum = $chNum - 1
    $nextNum = $chNum + 1
    
    $footerPattern = '(?s)<div class="p-3 border-t border-slate-800/90 bg-darker.*?<\/div>\s*<\/aside>'
    
    $newFooter = if ($chNum -eq 1) {
@"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Next Chapter (Soft Emerald Pastel with Silver Waves) -->
            <a href="chapter_2.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-100 hover:from-emerald-200 hover:to-teal-100 text-emerald-950 font-bold text-[11px] shadow-xs hover:shadow-emerald-400/20 transition-all flex items-center justify-center gap-1 group border border-emerald-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">לפרק הבא</span>
                <span class="relative z-10 transform group-hover:-translate-x-0.5 transition-transform font-mono text-xs">←</span>
            </a>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
    } elseif ($chNum -eq 11) {
@"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Previous Chapter (Soft Rose Pastel with Silver Waves) -->
            <a href="chapter_10.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-rose-100 via-rose-50 to-rose-100 hover:from-rose-200 hover:to-rose-100 text-rose-900 font-bold text-[11px] shadow-xs hover:shadow-rose-400/20 transition-all flex items-center justify-center gap-1 group border border-rose-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10 transform group-hover:translate-x-0.5 transition-transform font-mono text-xs">→</span>
                <span class="relative z-10">לפרק הקודם</span>
            </a>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
    } else {
@"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Previous (Soft Rose) & Next (Soft Sage/Emerald) Buttons with Subtle Shimmer -->
            <div class="grid grid-cols-2 gap-1.5">
                <a href="chapter_$prevNum.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-rose-100 via-rose-50 to-rose-100 hover:from-rose-200 hover:to-rose-100 text-rose-900 font-bold text-[11px] shadow-xs hover:shadow-rose-400/20 transition-all flex items-center justify-center gap-1 group border border-rose-300/80 text-center">
                    <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                    <span class="relative z-10 transform group-hover:translate-x-0.5 transition-transform font-mono text-xs">→</span>
                    <span class="relative z-10">לפרק הקודם</span>
                </a>
                <a href="chapter_$nextNum.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-100 hover:from-emerald-200 hover:to-teal-100 text-emerald-950 font-bold text-[11px] shadow-xs hover:shadow-emerald-400/20 transition-all flex items-center justify-center gap-1 group border border-emerald-300/80 text-center">
                    <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                    <span class="relative z-10">לפרק הבא</span>
                    <span class="relative z-10 transform group-hover:-translate-x-0.5 transition-transform font-mono text-xs">←</span>
                </a>
            </div>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button with Subtle Shimmer) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
    }

    if ($content -match $footerPattern) {
        $content = [regex]::Replace($content, $footerPattern, $newFooter, 1)
    } else {
        # Check if already has our newer footer pattern
        $altFooterPattern = '(?s)<div class="p-3 border-t border-slate-800/90 bg-darker space-y-2.*?<\/aside>'
        if ($content -match $altFooterPattern) {
            $content = [regex]::Replace($content, $altFooterPattern, $newFooter, 1)
        }
    }

    [System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Chapter $chNum updated successfully." -ForegroundColor Green
}

# Run for chapter 3 as a test first
Update-ChapterHtml 3
