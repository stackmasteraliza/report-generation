import api from './api';

/**
 * Winners Service
 * Handles all winner-related API calls
 */

/**
 * Create a new winner
 * @param {Object} winnerData - Winner data
 * @returns {Promise} Created winner
 */
export const createWinner = async (winnerData) => {
  const response = await api.post('/winners', winnerData);
  return response.data;
};

/**
 * Get all winners with filters
 * @param {Object} filters - Filter options
 * @returns {Promise} Paginated winners list
 */
export const getWinners = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.category) params.append('category', filters.category);
  if (filters.templateType) params.append('templateType', filters.templateType);
  if (filters.status) params.append('status', filters.status);
  if (filters.year) params.append('year', filters.year);
  if (filters.search) params.append('search', filters.search);
  if (filters.page) params.append('page', filters.page);
  if (filters.limit) params.append('limit', filters.limit);

  const response = await api.get(`/winners?${params.toString()}`);
  return response.data;
};

/**
 * Get a single winner by ID
 * @param {string} id - Winner ID
 * @returns {Promise} Winner details
 */
export const getWinner = async (id) => {
  const response = await api.get(`/winners/${id}`);
  return response.data;
};

/**
 * Get winner data formatted for PDF generation
 * @param {string} id - Winner ID
 * @returns {Promise} PDF-formatted data
 */
export const getWinnerPdfData = async (id) => {
  const response = await api.get(`/winners/${id}/pdf-data`);
  return response.data;
};

/**
 * Update winner basic info
 * @param {string} id - Winner ID
 * @param {Object} updateData - Updated fields
 * @returns {Promise} Updated winner
 */
export const updateWinner = async (id, updateData) => {
  const response = await api.patch(`/winners/${id}`, updateData);
  return response.data;
};

/**
 * Update winner content (AI generated)
 * @param {string} id - Winner ID
 * @param {Object} contentData - Content fields
 * @returns {Promise} Updated winner
 */
export const updateWinnerContent = async (id, contentData) => {
  const response = await api.patch(`/winners/${id}/content`, contentData);
  return response.data;
};

/**
 * Update winner PDF content (comprehensive update)
 * @param {string} id - Winner ID
 * @param {Object} pdfContentData - PDF content data
 * @returns {Promise} Updated winner
 */
export const updateWinnerPdfContent = async (id, pdfContentData) => {
  const response = await api.patch(`/winners/${id}/pdf-content`, pdfContentData);
  return response.data;
};

/**
 * Generate AI content for winner
 * @param {string} id - Winner ID
 * @returns {Promise} Updated winner with AI content
 */
export const generateWinnerAiContent = async (id) => {
  const response = await api.post(`/winners/${id}/generate-content`);
  return response.data;
};

/**
 * Delete a winner
 * @param {string} id - Winner ID
 * @returns {Promise} Deletion result
 */
export const deleteWinner = async (id) => {
  const response = await api.delete(`/winners/${id}`);
  return response.data;
};

/**
 * Get all award categories
 * @returns {Promise} Award categories list
 */
export const getAwardCategories = async () => {
  const response = await api.get('/winners/categories');
  return response.data;
};

/**
 * Get categories filtered by template type
 * @param {string} templateType - Template type (LEADERSHIP, ENTERPRISE, SUSTAINABILITY, NON_WINNER)
 * @returns {Promise} Filtered categories list
 */
export const getCategoriesByTemplate = async (templateType) => {
  const response = await api.get(`/winners/categories/by-template?templateType=${templateType}`);
  return response.data;
};

/**
 * Refine specific winner content field using AI
 * @param {string} winnerId - Winner ID
 * @param {string} fieldName - Field name to refine
 * @param {string} currentContent - Current content of the field
 * @param {string} instruction - User's refinement instruction
 * @returns {Promise} Updated content for the field
 */
export const refineWinnerContent = async (winnerId, fieldName, currentContent, instruction) => {
  const response = await api.post(`/winners/${winnerId}/refine`, {
    fieldName,
    currentContent,
    instruction
  });
  return response.data;
};
