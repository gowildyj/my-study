import Foundation
import AppKit
import PDFKit

// Extract a rectangular region from the ORIGINAL PDF page.
// Crop coordinates are fractions of the top-left-oriented page image.
let argv = CommandLine.arguments
guard argv.count == 8,
      let pageIndex = Int(argv[2]),
      let x = Double(argv[3]), let y = Double(argv[4]),
      let w = Double(argv[5]), let h = Double(argv[6]),
      pageIndex > 0, x >= 0, y >= 0, w > 0, h > 0, x + w <= 1.001, y + h <= 1.001
else {
    fputs("사용법: swift extract-exam-figure.swift <pdf> <page> <x> <y> <width> <height> <output.png>\n", stderr)
    exit(2)
}
guard let pdf = PDFDocument(url: URL(fileURLWithPath: argv[1])),
      let page = pdf.page(at: pageIndex - 1) else {
    fputs("원본 PDF 또는 페이지를 열 수 없습니다.\n", stderr)
    exit(2)
}
let bounds = page.bounds(for: .mediaBox)
let scale: CGFloat = 3.2
let picture = page.thumbnail(of: NSSize(width: bounds.width * scale,
                                        height: bounds.height * scale), for: .mediaBox)
guard let bitmap = picture.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    fputs("PDF 렌더링 실패\n", stderr)
    exit(3)
}
let crop = CGRect(x: CGFloat(x) * CGFloat(bitmap.width),
                  y: CGFloat(y) * CGFloat(bitmap.height),
                  width: CGFloat(w) * CGFloat(bitmap.width),
                  height: CGFloat(h) * CGFloat(bitmap.height)).integral
guard let cut = bitmap.cropping(to: crop),
      let png = NSBitmapImageRep(cgImage: cut).representation(using: .png, properties: [:]) else {
    fputs("원본 PDF 그림 자르기 실패\n", stderr)
    exit(3)
}
try png.write(to: URL(fileURLWithPath: argv[7]), options: .atomic)
print("원본 PDF \(pageIndex)쪽의 지정 영역을 그대로 추출했습니다. \(cut.width)×\(cut.height)px")
