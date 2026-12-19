import { File, FileHandle, FileMode } from 'expo-file-system';
import { parseFromTokenizer, selectCover, type IPicture } from 'music-metadata';
import {
  AbstractTokenizer,
  EndOfStreamError,
  type IRandomAccessFileInfo,
  type IReadChunkOptions,
} from 'strtok3/core';

export interface AudioMetadata {
  title?: string;
  artist?: string;
  album?: string;
  cover: IPicture | null;
}

class ExpoFileTokenizer extends AbstractTokenizer {
  readonly fileInfo: IRandomAccessFileInfo;
  private readonly handle: FileHandle;

  constructor(file: File, mimeType?: string) {
    super();
    const size = file.size;
    if (size === null) {
      throw new Error(`Impossible de lire la taille du fichier audio "${file.name}".`);
    }
    this.fileInfo = {
      size,
      mimeType: mimeType || file.type || undefined,
      path: file.name,
    };
    this.handle = file.open(FileMode.ReadOnly);
  }

  supportsRandomAccess() {
    return true;
  }

  setPosition(position: number) {
    this.position = position;
  }

  async readBuffer(buffer: Uint8Array, options?: IReadChunkOptions) {
    const normalized = this.normalizeOptions(buffer, options);
    const bytesRead = await this.readAt(buffer, normalized.position, normalized.length, normalized.mayBeLess);
    this.position = normalized.position + bytesRead;
    return bytesRead;
  }

  async peekBuffer(buffer: Uint8Array, options?: IReadChunkOptions) {
    const normalized = this.normalizeOptions(buffer, options);
    return this.readAt(buffer, normalized.position, normalized.length, normalized.mayBeLess);
  }

  private async readAt(buffer: Uint8Array, position: number, length: number, mayBeLess?: boolean) {
    const availableBytes = Math.max(0, Math.min(this.fileInfo.size - position, length));
    if (!mayBeLess && availableBytes < length) {
      throw new EndOfStreamError();
    }

    this.handle.offset = position;
    const bytes = await this.handle.readBytes(availableBytes);
    buffer.set(bytes);
    return bytes.length;
  }

  async close() {
    this.handle.close();
    await super.close();
  }
}

export async function readAudioMetadata(file: File, mimeType?: string): Promise<AudioMetadata> {
  const tokenizer = new ExpoFileTokenizer(file, mimeType);
  try {
    const metadata = await parseFromTokenizer(tokenizer);
    const tags = metadata.common;
    return {
      title: tags.title?.trim() || undefined,
      artist:
        tags.artist?.trim() ||
        tags.artists?.filter(Boolean).join(', ').trim() ||
        tags.albumartist?.trim() ||
        undefined,
      album: tags.album?.trim() || undefined,
      cover: selectCover(tags.picture),
    };
  } finally {
    await tokenizer.close();
  }
}
