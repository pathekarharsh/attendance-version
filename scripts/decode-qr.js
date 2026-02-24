// Simple QR decode using jimp + qrcode-reader
// Usage: node scripts/decode-qr.js ../../student_P001_qr.png

const JimpImport = require("jimp")
const Jimp = JimpImport && JimpImport.default ? JimpImport.default : JimpImport
const QrCode = require("qrcode-reader")
const path = require("path")

const imgPath = process.argv[2] || path.join(__dirname, "..", "..", "student_P001_qr.png")

Jimp.read(imgPath)
  .then((image) => {
    const qr = new QrCode()
    qr.callback = function (err, value) {
      if (err) {
        console.error("QR decode error:", err)
        process.exit(2)
      }
      console.log("--- QR raw result ---")
      console.log(value && value.result ? value.result : null)
      try {
        const parsed = JSON.parse(value.result)
        console.log("--- Parsed JSON ---")
        console.log(JSON.stringify(parsed, null, 2))
      } catch (e) {
        // not JSON
      }
    }
    qr.decode(image.bitmap)
  })
  .catch((err) => {
    console.error("Failed to read image:", err.message)
    process.exit(1)
  })
