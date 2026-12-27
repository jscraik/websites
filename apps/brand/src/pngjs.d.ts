// Only the synchronous RGBA writer is used, at build time for the still frame.
declare module "pngjs" {
  export const PNG: {
    sync: { write(image: { width: number; height: number; data: Buffer }): Buffer }
  }
}
