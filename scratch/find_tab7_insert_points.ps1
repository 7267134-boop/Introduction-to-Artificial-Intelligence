$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Find tab-6 end
$tab6Start = $c.IndexOf('id="tab-6"')
$tab6Close = $c.IndexOf('</section>', $tab6Start)
Write-Host "tab-6 close at: $tab6Close"

# Find repo-mcq-tab-6 end
$mcq6Start = $c.IndexOf('id="repo-mcq-tab-6"')
$mcq6Close = $c.IndexOf('</div>', $mcq6Start)
# Find the next closing </div> of repo-mcq-tab-6
$nextDiv = $c.IndexOf('<!-- ============================================================== -->', $mcq6Start)
if ($nextDiv -lt 0) {
    $nextDiv = $c.IndexOf('</div>' + "`r`n    </div>", $mcq6Start)
}
Write-Host "mcq-6 next div at: $nextDiv"
