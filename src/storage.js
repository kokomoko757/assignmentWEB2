const fs = require('fs/promises');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'books.json');

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
    } else {
      throw err;
    }
  }
}

async function readAll() {
  await ensureDataFile();
  const content = await fs.readFile(DATA_FILE, 'utf8');
  if (!content.trim()) {
    return [];
  }
  return JSON.parse(content);
}

async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

module.exports = {
  readAll,
  writeAll,
  DATA_FILE,
};
