param([Parameter(Mandatory=$true)][string]$InputFile, [Parameter(Mandatory=$true)][string]$Target, [ValidateSet('wps','powerpoint')][string]$Engine)
$ErrorActionPreference='Stop'
$prog=if ($Engine -eq 'wps') {'KWPP.Application'} else {'PowerPoint.Application'}
$office=New-Object -ComObject $prog
$path=(Resolve-Path -LiteralPath $InputFile).Path
$folder=(New-Item -Path $Target -ItemType Directory -ErrorAction Stop).FullName
$deck=$office.Presentations.Open($path,-1,0,0)
try {
  foreach ($page in $deck.Slides) {
    $page.Export((Join-Path $folder ("{0}.png" -f $page.SlideIndex)),'PNG',1200,675)
  }
} finally {
  $deck.Close()
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($deck)
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($office)
}
