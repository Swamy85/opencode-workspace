$ErrorActionPreference = 'Stop'
$pptx = 'C:\Users\HP\Desktop\OpenCode\PPT\Mobile_Phone_High_Prices_Colorful.pptx'
$pdf  = 'C:\Users\HP\Desktop\OpenCode\PPT\Mobile_Phone_High_Prices_Colorful.pdf'
$out  = 'C:\Users\HP\Desktop\OpenCode\PPT\preview\slides'
$ppt = New-Object -ComObject PowerPoint.Application
try {
  $pres = $ppt.Presentations.Open($pptx, $true, $false, $false)
  $pres.SaveAs($pdf, 32)
  $pres.Export($out, 'PNG', 1600, 900)
  $pres.Close()
  Write-Output "EXPORT_OK $pdf"
} finally {
  $ppt.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
}
