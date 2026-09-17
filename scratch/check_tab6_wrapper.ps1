$tab6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

Write-Host "Tab6 length: $($tab6.Length)"
Write-Host "Tab6 start (150 chars):"
Write-Host $tab6.Substring(0, 150)
Write-Host "Tab6 end (150 chars):"
Write-Host $tab6.Substring($tab6.Length - 150)

$repo = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_repo_tab6.html", [System.Text.Encoding]::UTF8)
Write-Host "Repo length: $($repo.Length)"
Write-Host "Repo start (150 chars):"
Write-Host $repo.Substring(0, 150)
Write-Host "Repo end (150 chars):"
Write-Host $repo.Substring($repo.Length - 150)
