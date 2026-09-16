[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "CH $ch has sidebar-toggle-btn: " $c.Contains("sidebar-toggle-btn")
    Write-Host "CH $ch has toggleSidebar: " $c.Contains("toggleSidebar")
    Write-Host "CH $ch has nav-btn: " $c.Contains("nav-btn")
    Write-Host "CH $ch has .active-nav: " $c.Contains("active-nav")
}
