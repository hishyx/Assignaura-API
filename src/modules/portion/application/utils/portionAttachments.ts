import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import { PortionDTO, PortionRecordDTO } from "../dtos/portionDto.js";

export const withSignedPortionAttachmentUrls = async (
  storageProvider: IStorageProvider,
  portion: PortionRecordDTO,
): Promise<PortionDTO> => {
  const attachments = await Promise.all(
    portion.attachments.map(
      async ({ fileKey: _fileKey, fileName: _fileName, ...rest }, index) => ({
        ...rest,
        url: await storageProvider.getSignedUrl(
          portion.attachments[index].fileKey,
        ),
      }),
    ),
  );

  return {
    ...portion,
    attachments,
  };
};
