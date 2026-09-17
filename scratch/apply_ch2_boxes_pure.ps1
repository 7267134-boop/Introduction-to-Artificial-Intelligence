# Pure ASCII PowerShell script to apply ch2_boxes.json to chapter_2.html
$ErrorActionPreference = "Stop"

$boxes = [System.IO.File]::ReadAllText("scratch\ch2_boxes.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$file = "chapter_2.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# 1. Box 1: Counterexample graph
$pat1 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-6 shadow-md">.*?<!-- Mathematical Proof Steps Card -->'
if ($c -match $pat1) {
    $c = [regex]::Replace($c, $pat1, ($boxes.newBox1 + "`n`n                            <!-- Mathematical Proof Steps Card -->"), 1)
    Write-Host "Updated Box 1 (Counterexample Graph)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 1"
}

# 2. Box 2: Math Spec Box (line 854)
$pat2 = '(?s)<div class="p-5 rounded-2xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-2 my-4 shadow-md">.*?<!-- Structural Insight -->'
if ($c -match $pat2) {
    $c = [regex]::Replace($c, $pat2, ($boxes.newBox2 + "`n`n                            <!-- Structural Insight -->"), 1)
    Write-Host "Updated Box 2 (Math Spec Box)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 2"
}

# 3. Box 3: Binary Decoder Card (line 998)
$pat3 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-6 shadow-lg">.*?<!-- Big Lesson Card -->'
if ($c -match $pat3) {
    $c = [regex]::Replace($c, $pat3, ($boxes.newBox3 + "`n`n                            <!-- Big Lesson Card -->"), 1)
    Write-Host "Updated Box 3 (Binary Decoder)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 3"
}

# 4. Box 4: Arrows Formal Spec Card (line 1131)
$pat4 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-3 shadow-md">.*?<!-- Non-admissible Heuristic Analysis -->'
if ($c -match $pat4) {
    $c = [regex]::Replace($c, $pat4, ($boxes.newBox4 + "`n`n                            <!-- Non-admissible Heuristic Analysis -->"), 1)
    Write-Host "Updated Box 4 (Arrows Spec Card)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 4"
}

# 5. Box 5: Graph Spec Cards (line 1397)
$pat5 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-4 shadow-lg">.*?<!-- Traces Section: Step-by-Step for all 4 algorithms -->'
if ($c -match $pat5) {
    $c = [regex]::Replace($c, $pat5, ($boxes.newBox5 + "`n`n                            <!-- Traces Section: Step-by-Step for all 4 algorithms -->"), 1)
    Write-Host "Updated Box 5 (Graph Spec Cards)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 5"
}

# 6. Box 6: SA Algorithmic Mechanism (line 1905)
$pat6 = '(?s)<div class="p-5 rounded-2xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-3 shadow-md">.*?<!-- Mathematical Behavior Analysis -->'
if ($c -match $pat6) {
    $c = [regex]::Replace($c, $pat6, ($boxes.newBox6 + "`n`n                            <!-- Mathematical Behavior Analysis -->"), 1)
    Write-Host "Updated Box 6 (SA Mechanism)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 6"
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Successfully written updated chapter_2.html" -ForegroundColor Green
