function Make-Word($chars) {
    return -join ($chars | ForEach-Object { [char]$_ })
}
$w_mivchanim = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05e0, 0x05d9, 0x05dd)

$files = Get-ChildItem scratch/ch9_part*.html
foreach ($file in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    if ($text.IndexOf($w_mivchanim) -ge 0) {
        Write-Output "Found in $($file.Name)"
        $lines = $text -split "`r?`n"
        for ($i = 0; $i -lt $lines.Length; $i++) {
            if ($lines[$i].IndexOf($w_mivchanim) -ge 0) {
                Write-Output "  Line $($i+1): $($lines[$i])"
            }
        }
    }
}
