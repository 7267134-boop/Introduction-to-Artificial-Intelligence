# Backup chapter_7.html first
Copy-Item "chapter_7.html" "chapter_7.html.bak" -Force
Write-Host "Backup created: chapter_7.html.bak"

$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# 1. Remove theme-manager.js references
$c7 = $c7.Replace('<script src="theme-manager.js"></script>', '')

# 2. Add Tab 6 question button in sidebar if not present
$oldTab6Btn = @'
            <!-- Tab 6: Summary & Master Cheat Sheet -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
                    <span>📖 7.6 צ'יט-שיט מאסטר, השוואות וסיכום הקורס</span>
                </button>
            </div>
'@

$newTab6Btn = @'
            <!-- Tab 6: Summary & Master Cheat Sheet -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
                    <span>📖 7.6 צ'יט-שיט מאסטר, השוואות וסיכום הקורס</span>
                </button>
                <button onclick="showQuestions('tab-6', '7.6 צ''יט-שיט מאסטר, השוואות וסיכום הקורס', event)"
                    class="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-slate-800/90 hover:bg-blue-600 text-slate-400 group-hover/nav:text-slate-200 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-slate-700/60 shadow-sm cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.6">
                    ❓
                </button>
            </div>
'@

if ($c7.Contains($oldTab6Btn)) {
    $c7 = $c7.Replace($oldTab6Btn, $newTab6Btn)
    Write-Host "Tab 6 sidebar question button added."
}

# 3. Update handleOptionClick to support retries on wrong answer
$oldHoc = [regex]::Match($c7, '(?s)function handleOptionClick\(btn, isCorrect, questionId\)\s*\{.*?window\.showTab').Value
if ($oldHoc) {
    $newHoc = @'
function handleOptionClick(btn, isCorrect, questionId) {
            const parent = btn.closest('.mcq-card');
            if (!parent) return;

            if (isCorrect) {
                // Correct answer selected - lock question and show success
                const allBtns = parent.querySelectorAll('.mcq-option-btn');
                allBtns.forEach(b => b.disabled = true);
                btn.classList.add('correct-opt');
                if (!btn.querySelector('.badge-feedback')) {
                    const badge = document.createElement('span');
                    badge.className = 'text-emerald-600 font-black text-sm mr-2 badge-feedback';
                    badge.textContent = '✓ נכון!';
                    btn.appendChild(badge);
                }

                // Open explanation accordion automatically
                const explanation = parent.querySelector('.mcq-explanation');
                if (explanation) {
                    explanation.open = true;
                    if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
                        MathJax.typesetPromise([explanation]).catch(e => console.error(e));
                    }
                }
            } else {
                // Wrong answer selected - disable only this button and allow retry!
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

        // Handle keyboard Esc to close modal
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeQuestionsModal();
            }
        });

        // Expose functions to window
        window.showTab
'@
    $c7 = $c7.Replace($oldHoc, $newHoc)
    Write-Host "handleOptionClick successfully updated for retries."
}

# 4. Extract ch7-svg-tab1 and move it after Hero Banner
$svgTab1Match = [regex]::Match($c7, '(?s)<div id="ch7-svg-tab1".*?</div>\s*</div>\s*</div>')
if ($svgTab1Match.Success) {
    $svgBlock = $svgTab1Match.Value
    # Remove it from top
    $c7 = $c7.Replace($svgBlock, '')
    Write-Host "ch7-svg-tab1 removed from top."
} else {
    $svgBlock = ""
}

# Define welcome boxes
$wb1 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: לפרק לוגיקה לגורמים ולהבין את הרזולוציה שמאחורי הקלעים</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! ברוכים הבאים לפרק 7. תחשיב הפסוקים נראה במבט ראשון כמו אלגברה בוליאנית פשוטה, אבל בעולם ה-AI הוא משמש כמנוע היסק חיוני לקבלת החלטות פורמלית. המטרה כאן אינה רק למלא טבלת אמת ידנית של 8 או 16 שורות, אלא להבין איך מחשב יכול להוכיח טענות מורכבות ללא צורך בסריקה אקספוננציאלית. נלמד כיצד המרת CNF פועלת בדיוק כמו פירוק לגורמים באלגברה, וכיצד רזולוציית הפרכה (Refutation Resolution) מאפשרת לסוכן להניח את שלילת היעד ולהגיע לסתירה (פסוקית ריקה $\square$) ביעילות מפתיעה.
                        </p>
                    </div>

                    <!-- Intuition Box: Eye-Level Analogy -->
                    <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200/80 mb-8 space-y-3">
                        <h4 class="text-base font-extrabold text-blue-900 flex items-center gap-2">
                            <span>💡</span>
                            <span>אינטואיציה בגובה העיניים: אנלוגיית חקירת הבלש בבית המשפט</span>
                        </h4>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            תארו לעצמכם חוקר משטרה המציג שתי עדויות: "או שהחשוד היה בבנק, או שהוא היה ברכבת". העד השני מוכיח מעל לכל ספק: "החשוד לא היה ברכבת". כלל הרזולוציה "מבטל" את האפשרות של הרכבת ומותיר מסקנה ודאית בלתי ניתנת לערעור: <strong>החשוד היה בבנק!</strong> רזולוציית הפרכה פועלת בדיוק כך: מניחים את ההפך ממה שרוצים להוכיח, ואם כל הדרכים מובילות לסתירה מוחלטת – הטענה המקורית נכונה בוודאות מתמטית.
                        </p>
                    </div>
'@

# Inject welcome box 1 and svgBlock after Hero Banner of Tab 1
$heroTab1Marker = '<!-- Section 1: The Core Exercise Presentation -->'
if ($c7.Contains($heroTab1Marker)) {
    $c7 = $c7.Replace($heroTab1Marker, "$wb1`n`n$svgBlock`n`n$heroTab1Marker")
    Write-Host "Tab 7.1 welcome box and svg moved below Hero Banner."
}

# Tab 7.2 Welcome Box
$wb2 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: מנועי SAT מודרניים – מתיאוריה שלמות לביצועי שיא</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! בעיית SAT היא בעיית ה-NP-Complete הראשונה שהוכחה בהיסטוריה, אך באופן מדהים, פותרי SAT מודרניים פותרים היום בעיות תעשייתיות עם מיליוני משתנים! איך זה ייתכן? בזכות שלושה עקרונות פשוטים שהופכים את החיפוש העיוור למדויק: סיום מוקדם, ליטרלים טהורים (Pure Symbols) ופסוקיות יחידה (Unit Clauses) באלגוריתם DPLL. בנוסף, נכיר את WalkSAT – גישת חיפוש מקומי מבריקה שמוותרת על ודאות של 100% תמורת מהירות שיא, ואת עולם פסוקיות הורן שבו הכל נפתר בזמן ליניארי מוחלט.
                        </p>
                    </div>

                    <!-- Intuition Box: Eye-Level Analogy -->
                    <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200/80 mb-8 space-y-3">
                        <h4 class="text-base font-extrabold text-blue-900 flex items-center gap-2">
                            <span>💡</span>
                            <span>אינטואיציה בגובה העיניים: אנלוגיית מילוי לוח סודוקו</span>
                        </h4>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            פתרון נוסחת CNF בעזרת DPLL דומה להפליא לפתרון סודוקו: כשרואים שורה שבה חסר רק מספר יחיד (פסוקית יחידה), לא מנחשים – משבצים אותו מיד! אם יש מספר שאין לגביו שום הגבלה סותרת (Pure Symbol), מציבים אותו מיד. רק כאשר אין ברירה, מנחשים השמה ובודקים. זו הסיבה ש-DPLL יעיל באלפי מונים מטבלאות אמת.
                        </p>
                    </div>
'@

$tab2BannerMarker = '(?s)(<section id="tab-2"[^>]*>.*?</div>\s*</div>)'
$mTab2 = [regex]::Match($c7, $tab2BannerMarker)
if ($mTab2.Success -and -not $c7.Contains('דברי המורה הפרטי: מנועי SAT מודרניים')) {
    $c7 = $c7.Insert($mTab2.Index + $mTab2.Length, "`n$wb2`n")
    Write-Host "Tab 7.2 welcome box injected."
}

# Tab 7.3 Welcome Box
$wb3 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: קופצים מדרגה לתחשיב היחסים מסדר ראשון (FOL)</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! תחשיב הפסוקים סובל ממגבלה קריטית: הוא רואה את העולם כאוסף עובדות מנותקות (P, Q, R) ואינו מסוגל לדבר על אובייקטים, יחסים ותכונות משותפות. בתחשיב היחסים (FOL) אנחנו מקבלים כוח ביטוי עצום: קבועים, פונקציות, פרדיקטים וכמתים ($\forall, \exists$). כאן מסתתרות מלכודות המבחן הקלאסיות ביותר של הקורס – למשל מדוע $\forall$ תמיד הולך יד ביד עם גרירה ($\Rightarrow$), ומדוע שימוש ב-$\land$ עם כמת כולל הוא אסון סמנטי שגורם לקריסת הטענה.
                        </p>
                    </div>

                    <!-- Intuition Box: Eye-Level Analogy -->
                    <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200/80 mb-8 space-y-3">
                        <h4 class="text-base font-extrabold text-blue-900 flex items-center gap-2">
                            <span>💡</span>
                            <span>אינטואיציה בגובה העיניים: שאילתת SQL במסד נתונים</span>
                        </h4>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            תחשבו על כמת כולל $\forall x [Student(x) \Rightarrow Smart(x)]$ כמו שאילתת סינון: "לכל שורה בטבלה, <em>אם</em> העמודה היא סטודנט, <em>אז</em> הוא חכם". אם נחליף את הגרירה ב-AND, נקבל טענה מגוחכת: "כל דבר ביקום הוא גם סטודנט וגם חכם" (כולל השולחן, החתול והטוסטר!).
                        </p>
                    </div>
'@

$tab3BannerMarker = '(?s)(<section id="tab-3"[^>]*>.*?</div>\s*</div>)'
$mTab3 = [regex]::Match($c7, $tab3BannerMarker)
if ($mTab3.Success -and -not $c7.Contains('דברי המורה הפרטי: קופצים מדרגה לתחשיב היחסים')) {
    $c7 = $c7.Insert($mTab3.Index + $mTab3.Length, "`n$wb3`n")
    Write-Host "Tab 7.3 welcome box injected."
}

# Tab 7.4 Welcome Box
$wb4 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: אמנות ההאחדה (Unification) ושרשור כללים</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! כדי לחבר בין כללים מופשטים לעובדות קונקרטיות בעולם, אנו זקוקים למנגנון שמוצא את ה"מכנה המשותף" בין ביטויים עם משתנים. מנגנון זה נקרא האחדה (Unification), ותוצאתו היא ה-MGU (Most General Unifier) – ההצבה המינימלית הכללית ביותר שהופכת שני ביטויים לזהים. נלמד ליישם אותו בשרשור קדימה (Forward Chaining) המונחה על ידי עובדות קיימות, ובשרשור אחורה (Backward Chaining) המונחה על ידי שאלות ויעדים.
                        </p>
                    </div>

                    <!-- Intuition Box: Eye-Level Analogy -->
                    <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200/80 mb-8 space-y-3">
                        <h4 class="text-base font-extrabold text-blue-900 flex items-center gap-2">
                            <span>💡</span>
                            <span>אינטואיציה בגובה העיניים: התאמת מפתח למנעול</span>
                        </h4>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            אם יש לכם כלל: "כל מי שאוכל תפוח הוא בריא", ונתון ש"דני אוכל תפוח", ההאחדה היא המנגנון שמזהה שניתן להציב $x = \text{Danny}$. ה-Occur Check מוודא שלא ננסה להציב מפתח בתוך עצמו ($x = f(x)$), מה שהיה גורם ללולאה אינסופית בייצור ביטויים.
                        </p>
                    </div>
'@

$tab4BannerMarker = '(?s)(<section id="tab-4"[^>]*>.*?</div>\s*</div>)'
$mTab4 = [regex]::Match($c7, $tab4BannerMarker)
if ($mTab4.Success -and -not $c7.Contains('דברי המורה הפרטי: אמנות ההאחדה')) {
    $c7 = $c7.Insert($mTab4.Index + $mTab4.Length, "`n$wb4`n")
    Write-Host "Tab 7.4 welcome box injected."
}

# Tab 7.5 Welcome Box
$wb5 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: הפסגה הלוגית – 8 צעדי ההמרה ל-CNF וסקולמיזציה</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! הגענו לנושא הנחשב למאתגר ביותר בפרק 7 – רזולוציה בתחשיב היחסים. כדי להפעיל רזולוציה על משפטי FOL, עלינו לעבור תהליך המרה קפדני בן 8 שלבים: מסילוק גרירות, דרך דחיפת שלילות פנימה, סטנדרטיזציה של שמות משתנים, סקולמיזציה (Skolemization) מדויקת – קבועים מול פונקציות סקולם לפי הכמתים הקודמים להם – השמטת כמתים כוללים, ופילוגים. נתרגל שלב אחר שלב עד להבנה עיוורת של כל שלב.
                        </p>
                    </div>

                    <!-- Intuition Box: Eye-Level Analogy -->
                    <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200/80 mb-8 space-y-3">
                        <h4 class="text-base font-extrabold text-blue-900 flex items-center gap-2">
                            <span>💡</span>
                            <span>אינטואיציה בגובה העיניים: קבוע סקולם מול פונקציית סקולם</span>
                        </h4>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            אם נאמר: "לכל אדם יש לב" ($\forall x \exists y Heart(y, x)$), האם לכולם יש את אותו לב משותף? ברור שלא! הלב תלוי באדם הספציפי, ולכן מחליפים את $y$ ב<strong>פונקציית סקולם</strong> $f(x)$. לעומת זאת, אם הטענה היא "קיים מישהו שהוא נשיא" ($\exists x President(x)$), ה-$x$ אינו תלוי באף משתנה אחר, ולכן הוא מוחלף ב<strong>קבוע סקולם</strong> $C_1$.
                        </p>
                    </div>
'@

$tab5BannerMarker = '(?s)(<section id="tab-5"[^>]*>.*?</div>\s*</div>)'
$mTab5 = [regex]::Match($c7, $tab5BannerMarker)
if ($mTab5.Success -and -not $c7.Contains('דברי המורה הפרטי: הפסגה הלוגית')) {
    $c7 = $c7.Insert($mTab5.Index + $mTab5.Length, "`n$wb5`n")
    Write-Host "Tab 7.5 welcome box injected."
}

# Tab 7.6 Welcome Box
$wb6 = @'
                    <!-- Welcome Box / Tutor Intro Note -->
                    <div class="welcome-box p-6 rounded-2xl mb-8">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-2xl">👋</span>
                            <h3 class="text-lg font-black text-blue-950">דברי המורה הפרטי: צ'יט-שיט מאסטר וסיכום מקיף לקראת המבחן</h3>
                        </div>
                        <p class="text-slate-700 text-sm md:text-base leading-relaxed">
                            שלום חברים! הגעתם ליחידת הסיכום והנעילה של פרק 7. כאן ריכזנו עבורכם את כל טבלאות ההשוואה המרכזיות: תחשיב הפסוקים מול FOL, אלגוריתמי הסקה וזמני ריצה, חוקי דה-מורגן וכמתים, רשימת מלכודות נפוצות במבחני OpenU, וטיפים מעשיים לפתרון תרגילי רזולוציה במינימום צעדים. השתמשו בטבלאות אלו כחזרה מהירה וממוקדת לפני פתרון מבחנים!
                        </p>
                    </div>
'@

$tab6BannerMarker = '(?s)(<section id="tab-6"[^>]*>.*?</div>\s*</div>)'
$mTab6 = [regex]::Match($c7, $tab6BannerMarker)
if ($mTab6.Success -and -not $c7.Contains('דברי המורה הפרטי: צ''יט-שיט מאסטר')) {
    $c7 = $c7.Insert($mTab6.Index + $mTab6.Length, "`n$wb6`n")
    Write-Host "Tab 7.6 welcome box injected."
}

# 5. Inject Question additions into repos
for ($i = 1; $i -le 6; $i++) {
    $addFile = "scratch/ch7_add_q$i.html"
    $addContent = [System.IO.File]::ReadAllText($addFile, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    $parts = $addContent.Split(@($splitMarker), [System.StringSplitOptions]::None)
    $openAdd = $parts[0]
    $mcqAdd = $splitMarker + $parts[1]

    # Inject into repo-open-tab-$i
    $openRepoId = "repo-open-tab-$i"
    $openEndMarker = "</div><!-- /repo-open-tab-$i -->"
    # Some tabs might have </div> followed by <!-- === or similar
    # Let's find repo-open-tab-$i container and append before its closing </div>
    $openPattern = '(?s)(<div id="' + $openRepoId + '"[^>]*>.*?)(</div>\s*<!--\s*===|\Z)'
    $mOpen = [regex]::Match($c7, $openPattern)
    if ($mOpen.Success) {
        $existingOpen = $mOpen.Groups[1].Value
        $suffix = $mOpen.Groups[2].Value
        # Verify not already injected
        if (-not $existingOpen.Contains('שאלה ' + $i + '.7') -and -not $existingOpen.Contains('שאלה ' + $i + '.6')) {
            $updatedOpen = $existingOpen + "`n" + $openAdd + "`n" + $suffix
            $c7 = $c7.Substring(0, $mOpen.Index) + $updatedOpen + $c7.Substring($mOpen.Index + $mOpen.Length)
            Write-Host "Open questions injected into $openRepoId"
        } else {
            Write-Host "Open questions already present in $openRepoId"
        }
    } else {
        Write-Warning "Could not find $openRepoId container!"
    }

    # Inject into repo-mcq-tab-$i
    $mcqRepoId = "repo-mcq-tab-$i"
    $mcqPattern = '(?s)(<div id="' + $mcqRepoId + '"[^>]*>.*?)(</div>\s*<!--\s*===|</div>\s*</div><!-- /questions-repo -->|\Z)'
    $mMcq = [regex]::Match($c7, $mcqPattern)
    if ($mMcq.Success) {
        $existingMcq = $mMcq.Groups[1].Value
        $suffixMcq = $mMcq.Groups[2].Value
        if (-not $existingMcq.Contains('שאלה ' + $i + '.7') -and -not $existingMcq.Contains('שאלה ' + $i + '.6')) {
            $updatedMcq = $existingMcq + "`n" + $mcqAdd + "`n" + $suffixMcq
            $c7 = $c7.Substring(0, $mMcq.Index) + $updatedMcq + $c7.Substring($mMcq.Index + $mMcq.Length)
            Write-Host "MCQ questions injected into $mcqRepoId"
        } else {
            Write-Host "MCQ questions already present in $mcqRepoId"
        }
    } else {
        Write-Warning "Could not find $mcqRepoId container!"
    }
}

# Write out updated chapter_7.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_7.html', $c7, $utf8NoBom)
Write-Host "Successfully applied all updates to chapter_7.html!"
