$ErrorActionPreference = "Stop"

$jsonText = [System.IO.File]::ReadAllText("scratch\author_replacements.json", [System.Text.Encoding]::UTF8)
$replacements = $jsonText | ConvertFrom-Json

$groups = $replacements | Group-Object ch

foreach ($g in $groups) {
    $ch = $g.Name
    $file = ".\chapter_$ch.html"
    Write-Host "=== Processing Chapter $ch ==="
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    foreach ($r in $g.Group) {
        $old = $r.old
        $new = $r.new
        if ($c.Contains($old)) {
            $c = $c.Replace($old, $new)
            Write-Host "  Replaced: $($old.Substring(0, [Math]::Min(35, $old.Length)))..."
        } else {
            Write-Warning "  NOT FOUND: $($old.Substring(0, [Math]::Min(40, $old.Length)))..."
        }
    }

    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    
    # Tag validation
    powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 $file
}

Write-Host "All author replacements completed!"
