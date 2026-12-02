export const formatFileSize = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const readFileAsDataUrl = (file, maxBytes = 8 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error(`File size must be under ${Math.round(maxBytes / (1024 * 1024))} MB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        fileUrl: reader.result,
        fileName: file.name,
        fileSize: formatFileSize(file.size)
      });
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

const getExtensionFromDataUrl = (dataUrl) => {
  const match = String(dataUrl || '').match(/^data:([^;]+);/);
  if (!match) return 'pdf';
  const mime = match[1].toLowerCase();
  if (mime.includes('pdf')) return 'pdf';
  if (mime.includes('wordprocessingml')) return 'docx';
  if (mime.includes('msword')) return 'doc';
  if (mime.includes('spreadsheetml')) return 'xlsx';
  if (mime.includes('ms-excel')) return 'xls';
  if (mime.includes('png')) return 'png';
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  if (mime.includes('plain')) return 'txt';
  return 'bin';
};

export const triggerDocumentDownload = (item) => {
  const url = item?.fileUrl || item?.fileData;
  if (!url) return;

  const safeTitle = (item.title || 'GOPCA_Document').replace(/[^a-zA-Z0-9._-]+/g, '_');
  const a = document.createElement('a');
  a.href = url;

  if (url.startsWith('data:')) {
    const ext = getExtensionFromDataUrl(url);
    a.download = item.fileName || `${safeTitle}.${ext}`;
  } else {
    const urlPath = url.split('?')[0];
    const extMatch = urlPath.match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? `.${extMatch[1]}` : '';
    a.download = item.fileName || `${safeTitle}${ext}`;
  }

  a.click();
};
