# Pure ASCII script to update handleOptionClick in chapter_10.html
$ErrorActionPreference = 'Stop'
$c10 = [System.IO.File]::ReadAllText('chapter_10.html', [System.Text.Encoding]::UTF8)

$oldPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?\n        \}\n\n        // Close modal on Escape key'
$m = [regex]::Match($c10, $oldPattern)

if ($m.Success) {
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
    $c10 = $c10.Substring(0, $m.Index) + $newHoc + $c10.Substring($m.Index + $m.Length)
    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
    [System.IO.File]::WriteAllText('chapter_10.html', $c10, $utf8NoBom)
    Write-Host "handleOptionClick in chapter_10.html updated successfully!"
} else {
    Write-Error "Could not match old handleOptionClick in chapter_10.html"
}
