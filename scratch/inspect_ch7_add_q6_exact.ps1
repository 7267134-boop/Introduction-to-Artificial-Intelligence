$q6 = [System.IO.File]::ReadAllText('scratch/ch7_add_q6.html', [System.Text.Encoding]::UTF8)

# Check details and mcq-cards
$dets = [regex]::Matches($q6, '<details\s+class="bg-slate-50|<details\s+class="open-q-item')
$allDets = [regex]::Matches($q6, '<details')
$mcqs = [regex]::Matches($q6, 'class="mcq-card')
Write-Host "ch7_add_q6.html - Root open questions: $($dets.Count), Total details: $($allDets.Count), MCQ cards: $($mcqs.Count)"
