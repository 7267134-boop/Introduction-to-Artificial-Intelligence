$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

# Check for terms
Write-Host "Contains 'ID3':" $t6.Contains('ID3')
Write-Host "Contains 'C4.5':" $t6.Contains('C4.5')
Write-Host "Contains 'CART':" $t6.Contains('CART')
Write-Host "Contains 'Random Forest':" $t6.Contains('Random Forest')
Write-Host "Contains '10':" $t6.Contains('10')
Write-Host "Contains '12':" $t6.Contains('12')

# Let's inspect around 'ID3'
$idx = $t6.IndexOf('ID3')
if ($idx -ge 0) {
    Write-Host "Around ID3 (200 chars):"
    Write-Host $t6.Substring($idx - 50, 200)
}
