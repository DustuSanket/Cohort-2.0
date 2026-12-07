import ImageKit, { toFile } from "@imagekit/nodejs";
import { config } from "../config/config.js";

const client = new ImageKit({
  privateKey: config.IMAGEKIT_PRIVATE_KEY,
});

/**
 * Upload a file buffer to ImageKit and return its public URL and file ID.
 * @param {{ buffer: Buffer, fileName: string, folder?: string }} input
 * @returns {Promise<{ url: string, fileId: string }>}
 */
export async function uploadFile({
  buffer,
  fileName,
  folder = "/Snitch/Products",
}) {
  const result = await client.files.upload({
    file: await toFile(buffer, fileName),
    fileName,
    folder,
    transformation: {
      pre: "w-1600,c-at_max,q-85",
    },
  });
  return {
    url: result.url,
    fileId: result.fileId,
  };
}

/**
 * Delete a previously uploaded ImageKit file by its file ID.
 * @param {string} fileId
 * @returns {Promise<object>} The ImageKit deletion response.
 */
export async function deleteFile(fileId) {
  return await client.files.delete(fileId);
}
