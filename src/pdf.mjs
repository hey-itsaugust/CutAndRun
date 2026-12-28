import {PDFDocument, rgb} from '../vendor/pdf-lib.mjs'

export async function makePdf(png, palette) {
  const doc = await PDFDocument.create()
  doc.setTitle(palette ? 'CutAndRun color palette' : 'CutAndRun')
  doc.setCreator('CutAndRun')
  if (palette) {
    const page = doc.addPage([420, 98 + palette.length * 48])
    page.drawText('CutAndRun  /  Color palette', { x: 28, y: page.getHeight()-42, size: 18 })
    palette.forEach((hex,i)=>{
      const y = page.getHeight()-100-i*48
      page.drawRectangle({x:28,y,width:245,height:35,color:rgb(...hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255)),borderColor:rgb(.8,.8,.8),borderWidth:.5})
      page.drawText(hex,{x:296,y:y+12,size:16})
    })
  } else {
    const image = await doc.embedPng(png)
    const {width,height} = image.scale(842 / Math.max(image.width,image.height))
    doc.addPage([width,height]).drawImage(image,{x:0,y:0,width,height})
  }
  return new Blob([await doc.save()], {type:'application/pdf'})
}
