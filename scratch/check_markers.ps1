[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

3..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "CH $ch has .concept-box: " $c.Contains(".concept-box")
    Write-Host "CH $ch has sidebar-collapsed aside: " $c.Contains(".sidebar-collapsed aside")
}
