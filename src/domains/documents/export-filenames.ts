export type DocumentExportDownloadFormat = "csv" | "package";

const documentExportFilenames: Record<DocumentExportDownloadFormat, string> = {
  csv: "documents-export.csv",
  package: "documents-package.zip",
};

export function documentExportFilename(format: DocumentExportDownloadFormat) {
  return documentExportFilenames[format];
}

