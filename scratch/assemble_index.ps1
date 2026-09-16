[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$p1 = [System.IO.File]::ReadAllText('scratch/part1_head_styles.html', [System.Text.Encoding]::UTF8)
$p2 = [System.IO.File]::ReadAllText('scratch/part2_hero.html', [System.Text.Encoding]::UTF8)
$p3 = [System.IO.File]::ReadAllText('scratch/part3_roadmap.html', [System.Text.Encoding]::UTF8)
$p4 = [System.IO.File]::ReadAllText('scratch/part4_summary_exam.html', [System.Text.Encoding]::UTF8)
$p5 = [System.IO.File]::ReadAllText('scratch/part5_modal_footer_js.html', [System.Text.Encoding]::UTF8)

$b64 = [System.IO.File]::ReadAllText('scratch/bg_base64.txt', [System.Text.Encoding]::ASCII).Trim()

$bgRule = "
        body::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: url('data:image/jpeg;base64,$b64');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            opacity: 0.16;
            z-index: -1;
            pointer-events: none;
        }
"

$placeholder = '/* BG_BASE64_PLACEHOLDER */'
$p1WithBg = $p1.Replace($placeholder, $bgRule)

$finalHtml = $p1WithBg + "`r`n" + $p2 + "`r`n" + $p3 + "`r`n" + $p4 + "`r`n" + $p5

[System.IO.File]::WriteAllText('index.html', $finalHtml, [System.Text.Encoding]::UTF8)
Write-Host "Successfully assembled index.html with base64 background!"
