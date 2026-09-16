$parts = @(
    "scratch/part1_head_styles.html",
    "scratch/part2_hero.html",
    "scratch/part3_roadmap.html",
    "scratch/part4_summary_exam.html",
    "scratch/part5_modal_footer_js.html"
)

$builder = [System.Text.StringBuilder]::new()
foreach ($p in $parts) {
    if (Test-Path $p) {
        $content = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
        [void]$builder.AppendLine($content)
    } else {
        Write-Error "Missing part file: $p"
        exit 1
    }
}

[System.IO.File]::WriteAllText("index.html", $builder.ToString(), [System.Text.Encoding]::UTF8)
Write-Host "Successfully assembled index.html with size: " ((Get-Item index.html).Length)
