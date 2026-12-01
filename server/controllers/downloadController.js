const { getStore, saveStore } = require('../db');

exports.getDownloads = (req, res) => {
  const store = getStore();
  const downloads = store.downloads || [];
  res.json({ success: true, count: downloads.length, downloads });
};

exports.createDownload = (req, res) => {
  const store = getStore();
  const newDl = {
    id: `dl-${Date.now()}`,
    formNumber: req.body.formNumber || `Form GOPCA/GEN-${Math.floor(10 + Math.random() * 90)}`,
    title: req.body.title,
    category: req.body.category || 'Application Forms',
    fileFormat: 'PDF',
    fileSize: req.body.fileSize || '520 KB',
    description: req.body.description || ''
  };

  store.downloads = [newDl, ...(store.downloads || [])];
  saveStore();
  res.status(201).json({ success: true, download: newDl });
};

exports.deleteDownload = (req, res) => {
  const store = getStore();
  store.downloads = (store.downloads || []).filter((d) => String(d.id) !== String(req.params.id));
  saveStore();
  res.json({ success: true, message: 'Download form removed' });
};
