export const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
export const formatDate = (date, language) => new Date(date).toLocaleDateString(language);
