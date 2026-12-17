const ALLOWED_FIELDS = ['title', 'author', 'year', 'isRead'];

function getCurrentYear() {
  return new Date().getFullYear();
}

function validateBook(payload, { isPatch = false } = {}) {
  const errors = [];
  const cleanData = {};
  const maxYear = getCurrentYear();

  // title: string (non-empty)
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'title')) {
    if (payload.title === undefined) {
      errors.push('title is required');
    } else if (typeof payload.title !== 'string' || payload.title.trim() === '') {
      errors.push('title must be a non-empty string');
    } else {
      cleanData.title = payload.title.trim();
    }
  }

  // author: string (non-empty)
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'author')) {
    if (payload.author === undefined) {
      errors.push('author is required');
    } else if (typeof payload.author !== 'string' || payload.author.trim() === '') {
      errors.push('author must be a non-empty string');
    } else {
      cleanData.author = payload.author.trim();
    }
  }

  // year: integer, 1450 to current year
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'year')) {
    if (payload.year === undefined) {
      errors.push('year is required');
    } else if (
      typeof payload.year !== 'number' ||
      !Number.isInteger(payload.year) ||
      payload.year < 1450 ||
      payload.year > maxYear
    ) {
      errors.push(`year must be an integer between 1450 and ${maxYear}`);
    } else {
      cleanData.year = payload.year;
    }
  }

  // isRead: boolean
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'isRead')) {
    if (payload.isRead === undefined) {
      errors.push('isRead is required');
    } else if (typeof payload.isRead !== 'boolean') {
      errors.push('isRead must be a boolean');
    } else {
      cleanData.isRead = payload.isRead;
    }
  }

  // Ignore unknown fields and server-managed fields (id, createdAt, updatedAt)
  // Only ALLOWED_FIELDS are copied into cleanData.
  return {
    isValid: errors.length === 0,
    errors,
    data: cleanData,
    allowedFields: ALLOWED_FIELDS,
  };
}

module.exports = {
  validateBook,
  ALLOWED_FIELDS,
};
