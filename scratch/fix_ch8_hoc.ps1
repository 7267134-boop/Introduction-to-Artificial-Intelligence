$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$oldPattern = '(?s)function handleOptionClick\(btn, isCorrect, qId\)\s*\{.*?</script>\s*</head>'
$m = [regex]::Match($c8, $oldPattern)
if ($m.Success) {
    Write-Host "Found handleOptionClick in Ch 8, length: $($m.Length)"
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
    $c8 = $c8.Substring(0, $m.Index) + $newHoc + $c8.Substring($m.Index + $m.Length)
    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
    [System.IO.File]::WriteAllText('chapter_8.html', $c8, $utf8NoBom)
    Write-Host "handleOptionClick successfully updated for Chapter 8!"
} else {
    Write-Host "Pattern not matched in Chapter 8!"
}
