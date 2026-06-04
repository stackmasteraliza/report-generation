/**
 * Validation utilities for form fields
 * These can be used on both frontend and backend
 */

/**
 * Validates that a title contains only alphabetic characters and spaces
 * @param {string} title - The title to validate
 * @returns {Object} - { isValid: boolean, error: string }
 */
export const validateTitle = (title) => {
  if (!title || title.trim() === "") {
    return { isValid: true, error: "" }; // Empty title is allowed (optional field)
  }

  const alphabetOnlyRegex = /^[A-Za-z\s]+$/;
  
  if (!alphabetOnlyRegex.test(title.trim())) {
    return {
      isValid: false,
      error: "Title can only contain letters and spaces."
    };
  }

  return { isValid: true, error: "" };
};

/**
 * Validates that a name contains only alphabetic characters and spaces
 * @param {string} name - The name to validate
 * @returns {Object} - { isValid: boolean, error: string }
 */
export const validateName = (name) => {
  if (!name || name.trim() === "") {
    return { isValid: false, error: "Name is required." };
  }

  const alphabetOnlyRegex = /^[A-Za-z\s]+$/;
  
  if (!alphabetOnlyRegex.test(name.trim())) {
    return {
      isValid: false,
      error: "Name cannot contain numbers or special characters."
    };
  }

  return { isValid: true, error: "" };
};

/**
 * Validates company name (allows alphabetic characters, spaces, and valid symbols)
 * @param {string} companyName - The company name to validate
 * @returns {Object} - { isValid: boolean, error: string }
 */
export const validateCompanyName = (companyName) => {
  if (!companyName || companyName.trim() === "") {
    return { isValid: true, error: "" }; // Empty company name might be allowed depending on template
  }

  // Allow alphabetic characters, spaces, and common business symbols (&, ., -, ', ")
  const validCompanyNameRegex = /^[A-Za-z\s&.\-'"]+$/;
  
  if (!validCompanyNameRegex.test(companyName.trim())) {
    return {
      isValid: false,
      error: "Company name can only contain letters, spaces, and valid symbols (&, ., -, ', \")."
    };
  }

  // Must contain at least one alphabetic character
  const hasAlphabetRegex = /[A-Za-z]/;
  if (!hasAlphabetRegex.test(companyName.trim())) {
    return {
      isValid: false,
      error: "Company name must contain at least one letter."
    };
  }

  return { isValid: true, error: "" };
};

/**
 * Validates year (must be 4-digit number within valid range)
 * @param {string|number} year - The year to validate
 * @returns {Object} - { isValid: boolean, error: string }
 */
export const validateYear = (year) => {
  if (!year || year.toString().trim() === "") {
    return { isValid: false, error: "Year is required." };
  }

  const yearStr = year.toString();
  
  if (!/^\d{4}$/.test(yearStr)) {
    return {
      isValid: false,
      error: "Please enter a proper year (4 digits required)."
    };
  }

  const yearNum = parseInt(yearStr, 10);
  const currentYear = new Date().getFullYear();
  
  if (yearNum < 1900 || yearNum > currentYear) {
    return {
      isValid: false,
      error: `Year must be between 1900 and ${currentYear}.`
    };
  }

  return { isValid: true, error: "" };
};

/**
 * Validates all winner form fields
 * @param {Object} formData - The form data to validate
 * @param {Object} templateConfig - Template-specific validation rules
 * @returns {Object} - { isValid: boolean, errors: Object }
 */
export const validateWinnerForm = (formData, templateConfig = {}) => {
  const errors = {};
  let isValid = true;

  // Validate name
  const nameValidation = validateName(formData.name);
  if (!nameValidation.isValid) {
    errors.name = nameValidation.error;
    isValid = false;
  }

  // Validate title
  const titleValidation = validateTitle(formData.title);
  if (!titleValidation.isValid) {
    errors.title = titleValidation.error;
    isValid = false;
  }

  // Validate company name
  const companyNameValidation = validateCompanyName(formData.companyName);
  if (!companyNameValidation.isValid) {
    errors.companyName = companyNameValidation.error;
    isValid = false;
  }

  // Validate year
  const yearValidation = validateYear(formData.year);
  if (!yearValidation.isValid) {
    errors.year = yearValidation.error;
    isValid = false;
  }

  // Template-specific validations
  if (templateConfig.requireName && (!formData.name || formData.name.trim() === "")) {
    errors.name = "Name is required for this template type.";
    isValid = false;
  }

  if (templateConfig.requireCompanyName && (!formData.companyName || formData.companyName.trim() === "")) {
    errors.companyName = "Company name is required for this template type.";
    isValid = false;
  }

  return { isValid, errors };
};