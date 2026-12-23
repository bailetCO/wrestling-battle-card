// Essai « Tokyo » : assemble des images (0000.jpg, 0001.jpg…) en une vidéo MP4 (H.264), sans ffmpeg : AVFoundation du Mac.
// Ajouté le 23/12/2026 (nuit, orbite de l'essai). Usage (compiler d'abord : « swift mp4.swift » mélange ses arguments aux nôtres) :
//   swiftc -O outils/essai-tokyo/mp4.swift -o /tmp/mp4 && /tmp/mp4 <dossier d'images> <sortie.mp4> [images/s]
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 3 else { print("Usage : swift mp4.swift <dossier> <sortie.mp4> [images/s]"); exit(1) }
let dossier = URL(fileURLWithPath: args[1]), sortie = URL(fileURLWithPath: args[2])
let parSeconde = Int32(args.count > 3 ? Int(args[3]) ?? 24 : 24)
let fichiers = try FileManager.default.contentsOfDirectory(atPath: dossier.path).filter { $0.hasSuffix(".jpg") || $0.hasSuffix(".png") }.sorted()
guard let premiere = NSImage(contentsOf: dossier.appendingPathComponent(fichiers[0])),
      let cg0 = premiere.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("première image illisible"); exit(1) }
let (largeur, hauteur) = (cg0.width, cg0.height)
try? FileManager.default.removeItem(at: sortie)
let ecrivain = try AVAssetWriter(outputURL: sortie, fileType: .mp4)
let entree = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: largeur, AVVideoHeightKey: hauteur,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 8_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
let adaptateur = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: entree, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB, kCVPixelBufferWidthKey as String: largeur, kCVPixelBufferHeightKey as String: hauteur,
])
ecrivain.add(entree)
ecrivain.startWriting()
ecrivain.startSession(atSourceTime: .zero)
for (i, nom) in fichiers.enumerated() {
  guard let image = NSImage(contentsOf: dossier.appendingPathComponent(nom)), let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  while !entree.isReadyForMoreMediaData { usleep(2000) }
  var tampon: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptateur.pixelBufferPool!, &tampon)
  guard let pb = tampon else { continue }
  CVPixelBufferLockBaseAddress(pb, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb), width: largeur, height: hauteur, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb),
                      space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
  ctx.draw(cg, in: CGRect(x: 0, y: 0, width: largeur, height: hauteur))
  CVPixelBufferUnlockBaseAddress(pb, [])
  adaptateur.append(pb, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: parSeconde))
}
entree.markAsFinished()
let fini = DispatchSemaphore(value: 0)
ecrivain.finishWriting { fini.signal() }
fini.wait()
print(ecrivain.status == .completed ? "ok : \(sortie.path) (\(fichiers.count) images, \(parSeconde) par seconde)" : "échec : \(String(describing: ecrivain.error))")
