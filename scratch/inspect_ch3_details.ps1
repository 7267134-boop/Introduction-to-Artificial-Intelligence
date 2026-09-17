# Detailed view of the 8 dark boxes in chapter_3.html
$ErrorActionPreference = "Stop"

$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)
for ($i=0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'class="[^"]*bg-slate-900' -and -not ($lines[$i] -match 'modal|fixed inset-0')) {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
        for ($k=1; $k -le 5; $k++) {
            if ($i+$k -lt $lines.Length) {
                Write-Host "   +${k}: $($lines[$i+$k].Trim())"
            }
        }
        Write-Host "------------------------"
    }
}
