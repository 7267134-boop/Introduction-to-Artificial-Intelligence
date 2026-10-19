[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

foreach ($i in 1..11) {
    $f = "$i.html"
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText((Resolve-Path $f), [System.Text.Encoding]::UTF8)
        
        Write-Output "================ $f ================"
        
        # Aside tag
        $mAside = [regex]::Match($c, '<aside[^>]+>')
        if ($mAside.Success) {
            Write-Output "ASIDE: $($mAside.Value)"
        }
        
        # Aside CSS
        $mAsideCss = [regex]::Match($c, 'aside\s*\{[^}]+\}')
        if ($mAsideCss.Success) {
            Write-Output "ASIDE CSS: $($mAsideCss.Value)"
        }
        
        # Collapsed CSS
        $mCollCss = [regex]::Match($c, '\.sidebar-collapsed\s+aside\s*\{[^}]+\}')
        if ($mCollCss.Success) {
            Write-Output "COLLAPSED CSS: $($mCollCss.Value)"
        }
        
        # Toggle btn CSS
        $mToggleNot = [regex]::Match($c, 'body:not\(\.sidebar-collapsed\)\s+#sidebar-toggle-btn\s*\{[^}]+\}')
        if ($mToggleNot.Success) {
            Write-Output "TOGGLE NOT COLLAPSED: $($mToggleNot.Value)"
        }
        
        $mToggleColl = [regex]::Match($c, 'body\.sidebar-collapsed\s+#sidebar-toggle-btn\s*\{[^}]+\}')
        if ($mToggleColl.Success) {
            Write-Output "TOGGLE COLLAPSED: $($mToggleColl.Value)"
        }
        
        $mToggleBase = [regex]::Match($c, '#sidebar-toggle-btn\s*\{[^}]+\}')
        if ($mToggleBase.Success) {
            Write-Output "TOGGLE BASE: $($mToggleBase.Value)"
        }
    }
}
