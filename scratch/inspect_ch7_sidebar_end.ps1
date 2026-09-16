$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Print 1000 characters starting from Tab 6 button in the sidebar
$idxBtnTab6 = $c7.IndexOf('btn-tab-6')
Write-Host "Index of btn-tab-6: $idxBtnTab6"
if ($idxBtnTab6 -ge 0) {
    Write-Host $c7.Substring($idxBtnTab6, [Math]::Min(3000, $c7.Length - $idxBtnTab6))
}
