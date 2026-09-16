[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
Write-Host "Has sidebar-animated-mesh: " $c.Contains("sidebar-animated-mesh")
Write-Host "Has silver-waves-bg: " $c.Contains("silver-waves-bg")
Write-Host "Has warm-scroll: " $c.Contains("warm-scroll")
Write-Host "Has q-btn-hint: " $c.Contains("q-btn-hint")
Write-Host "Has index.html footer link: " $c.Contains('href="index.html"')
$idxAside = $c.IndexOf("<aside")
$idxAsideEnd = $c.IndexOf("</aside>")
Write-Host "Aside tag found: " ($idxAside -ge 0)
Write-Host "Aside end found: " ($idxAsideEnd -ge 0)
Write-Host "Aside length: " ($idxAsideEnd - $idxAside)
Write-Host "=== ASIDE HEADER SNIPPET ==="
Write-Host $c.Substring($idxAside, 600)
Write-Host "=== ASIDE FOOTER SNIPPET ==="
Write-Host $c.Substring($idxAsideEnd - 600, 608)
