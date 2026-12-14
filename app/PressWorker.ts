import { makePress, type PressFrame } from "./PaperMesh";

const surface = new OffscreenCanvas(1, 1);
const paint = makePress(surface);

self.onmessage = (event: MessageEvent<PressFrame>) => {
  paint(event.data);
  const image = surface.transferToImageBitmap();
  self.postMessage({ image, bank: event.data.bank }, { transfer: [image] });
};
