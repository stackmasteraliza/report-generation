import { useState, useEffect } from "react";
import Modal from "./Modal";
import Dropdown from "./Dropdown";
import { getCategoryRequirements, apiToDisplayFormat, displayToApiFormat } from "../services/pastRecipientsService";

// Helper function to get field visibility based on category requirements
const getFieldVisibility = (category) => {
  const requirements = getCategoryRequirements(category);
  return {
    showPersonName: requirements?.type === 'INDIVIDUAL',
    showTitle: requirements?.type === 'INDIVIDUAL',
    primaryLabel: requirements?.primaryLabel || 'Name',
    secondaryLabel: requirements?.secondaryLabel || 'Company Name',
    isCompanyRequired: requirements?.requiredFields?.includes('company'),
    isPersonRequired: requirements?.requiredFields?.includes('name'),
    placeholder: requirements?.placeholder || {}
  };
};

const RecipientModal = ({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  categories = [],
}) => {
  const isEditMode = !!initialData;

  // Default form state
  const defaultFormData = {
    name: "",
    company: "",
    category: "",
    year: "",
    title: "",
    description: "",
  };

  const [formData, setFormData] = useState(defaultFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [categoryRequirements, setCategoryRequirements] = useState(null);

  // Reset or populate form when modal opens/closes or initialData changes
  useEffect(() => {
    if (isOpen) {
      // Clear all errors when modal opens to ensure clean state
      setFieldErrors({});
      
      if (initialData) {
        // Handle data mapping for company categories
        const displayCategory = apiToDisplayFormat(initialData.category);
        const requirements = getCategoryRequirements(displayCategory);
        const isCompanyCategory = requirements?.type === 'COMPANY' || requirements?.type === 'ORGANIZATION';
        
        console.log('Modal - Fetched data:', initialData);
        console.log('Modal - Display category:', displayCategory);
        console.log('Modal - Is company category:', isCompanyCategory);
        console.log('Modal - Requirements:', requirements);
        
        // For company categories, ensure company field is populated
        let companyValue = initialData.company || '';
        let nameValue = initialData.name || '';
        
        // If this is a company category but company field is empty, 
        // check if the name field contains the company name
        if (isCompanyCategory && !companyValue && nameValue) {
          console.log('Modal - Company category with empty company field, using name field as company');
          companyValue = nameValue;
          // For company categories, we don't need individual name
          nameValue = '';
        }
        
        setFormData({
          name: nameValue,
          company: companyValue,
          category: displayCategory,
          year: initialData.year || "",
          title: initialData.title || initialData.awardName || "",
          description: initialData.description || "",
        });

        // Set category requirements if category exists - use display format
        if (initialData.category) {
          setCategoryRequirements(requirements);
          console.log('Modal edit mode - API category:', initialData.category);
          console.log('Modal edit mode - Display category:', displayCategory);
          console.log('Modal edit mode - Requirements:', requirements);
        }
      } else {
        setFormData(defaultFormData);
        setCategoryRequirements(null);
      }
      // Always clear field errors when modal opens/resets
      setFieldErrors({});
    }
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Year validation: only allow 4-digit numbers between 1900 and current year
    if (name === "year") {
      const currentYear = new Date().getFullYear();
      
      // Allow empty string for clearing
      if (value === "") {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
        return;
      }
      
      // Only allow numeric input
      if (!/^\d+$/.test(value)) {
        return; // Don't update if non-numeric
      }
      
      // Limit to 4 digits maximum
      if (value.length > 4) {
        return; // Don't update if more than 4 digits
      }
      
      // If exactly 4 digits, validate range
      if (value.length === 4) {
        const yearNum = parseInt(value, 10);
        if (yearNum < 1900 || yearNum > currentYear) {
          return; // Don't update if out of valid range (1900-current year)
        }
      }
      
      // Allow partial input (1-3 digits) while typing
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
      return;
    }

    // Name validation: only alphabets and spaces (only for individual categories)
    if (name === "name" && value !== "") {
      // Check if this is an individual category that shows name field
      const fieldVisibility = getFieldVisibility(formData.category);
      
      // Only validate name format if the field is visible for individual categories
      if (fieldVisibility.showPersonName) {
        const alphabetOnlyRegex = /^[A-Za-z\s]*$/;
        if (!alphabetOnlyRegex.test(value)) {
          // Don't update the field if it contains numbers
          setFieldErrors((prev) => ({
            ...prev,
            name: "Name cannot contain numbers.",
          }));
          return;
        }
      }
    }

    // Company validation: must contain at least one alphabet
    if (name === "company" && value !== "") {
      const onlyNumbersRegex = /^[\d\s]*$/;
      if (onlyNumbersRegex.test(value)) {
        // If it's only numbers and spaces, show error
        setFieldErrors((prev) => ({
          ...prev,
          company: "Company name cannot be only numbers.",
        }));
      } else {
        // Clear error if valid
        if (fieldErrors.company === "Company name cannot be only numbers.") {
          setFieldErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors.company;
            return newErrors;
          });
        }
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Update category requirements when category changes
    if (name === "category") {
      const requirements = getCategoryRequirements(value);
      console.log('Category changed:', value, 'Requirements:', requirements);
      setCategoryRequirements(requirements);

      // Clear all field errors when category changes to prevent stale validation
      setFieldErrors({});

      // Clear hidden fields when category changes
      const fieldVisibility = getFieldVisibility(value);
      if (!fieldVisibility.showPersonName) {
        setFormData((prev) => ({
          ...prev,
          name: "", // Clear person name for non-individual categories
        }));
      }
      if (!fieldVisibility.showTitle) {
        setFormData((prev) => ({
          ...prev,
          title: "", // Clear title for non-individual categories
        }));
      }
    }
  };

  const handleSubmit = async () => {
    // Smart validation based on category requirements - always get fresh requirements
    const requirements = formData.category ? getCategoryRequirements(formData.category) : null;
    const fieldVisibility = getFieldVisibility(formData.category);
    
    console.log('Validation - Category:', formData.category);
    console.log('Validation - Requirements:', requirements);
    console.log('Validation - Field visibility:', fieldVisibility);
    console.log('Validation - Form data:', formData);
    
    // Don't validate if we don't have proper requirements yet
    if (!requirements || !formData.category) {
      console.log('Skipping validation - no requirements or category');
      setFieldErrors({});
      return;
    }
    
    const errors = {};
    let hasErrors = false;

    // Name validation: only alphabets and spaces (only if field is visible)
    if (fieldVisibility.showPersonName && formData.name && formData.name.trim() !== "") {
      const alphabetOnlyRegex = /^[A-Za-z\s]+$/;
      if (!alphabetOnlyRegex.test(formData.name.trim())) {
        errors.name = "Name cannot contain numbers.";
        hasErrors = true;
      }
    }

    // Company validation: must contain at least one alphabet
    if (formData.company && formData.company.trim() !== "") {
      const hasAlphabetRegex = /[A-Za-z]/;
      if (!hasAlphabetRegex.test(formData.company.trim())) {
        errors.company = "Company name cannot be only numbers.";
        hasErrors = true;
      }
    }

    // Check required fields based on category type and visibility
    console.log('Checking required fields...');
    console.log('Field visibility showPersonName:', fieldVisibility.showPersonName);
    console.log('Requirements requiredFields:', requirements.requiredFields);
    console.log('Form data name:', formData.name);
    console.log('Form data company:', formData.company);
    
    if (
      fieldVisibility.showPersonName &&
      requirements.requiredFields.includes("name") &&
      (!formData.name || formData.name.trim() === "")
    ) {
      console.log('Setting name required error for individual category');
      errors.name = `${requirements.primaryLabel || "Name"} is required`;
      hasErrors = true;
    }

    if (
      requirements.requiredFields.includes("company") &&
      (!formData.company || formData.company.trim() === "")
    ) {
      console.log('Setting company required error for company category');
      errors.company = `${requirements.primaryLabel === "Company Name" ? "Company Name" : requirements.primaryLabel || "Organization Name"} is required`;
      hasErrors = true;
    }

    if (!formData.category || formData.category.trim() === "") {
      errors.category = "Category is required";
      hasErrors = true;
    }

    if (!formData.year || formData.year === "") {
      errors.year = "Year is required";
      hasErrors = true;
    } else if (formData.year.toString().length !== 4) {
      errors.year = "Please enter a proper year (4 digits required)";
      hasErrors = true;
    } else {
      const yearNum = Number(formData.year);
      const currentYear = new Date().getFullYear();
      if (yearNum < 1900 || yearNum > currentYear) {
        errors.year = `Year must be between 1900 and ${currentYear}`;
        hasErrors = true;
      }
    }

    if (hasErrors) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    setFieldErrors({});

    try {
      // Convert category name to API format (display format to API format)
      const apiCategory = displayToApiFormat(formData.category);
      
      // For company categories, use company name as the name field
      const requirements = getCategoryRequirements(formData.category);
      const isCompanyCategory = requirements?.type === 'COMPANY' || requirements?.type === 'ORGANIZATION';
      
      console.log('Form data before processing:', formData);
      console.log('Category requirements:', requirements);
      console.log('Original category:', formData.category);
      console.log('API category format:', apiCategory);
      console.log('Is company category:', isCompanyCategory);
      
      const submitData = {
        category: apiCategory, // Use API format
        year: Number(formData.year),
        description: formData.description || '',
      };
      
      if (isCompanyCategory) {
        // For company categories, use company name as the primary name
        submitData.name = formData.company || '';
        submitData.company = formData.company || '';
      } else {
        // For individual categories, use person name
        submitData.name = formData.name || '';
        if (formData.company && formData.company.trim()) {
          submitData.company = formData.company.trim();
        }
        if (formData.title && formData.title.trim()) {
          submitData.title = formData.title.trim();
        }
      }
      
      console.log('Final submit data:', submitData);
      console.log('Data types:', {
        name: typeof submitData.name,
        category: typeof submitData.category,
        year: typeof submitData.year,
        company: typeof submitData.company,
        title: typeof submitData.title,
        description: typeof submitData.description
      });
      console.log('Form data before validation:', formData);
      console.log('Is company category:', isCompanyCategory);
      console.log('Requirements for validation:', requirements);
      
      // Validate required fields before sending - category-aware validation
      if (isCompanyCategory) {
        // For company categories, validate company field
        if (!formData.company || formData.company.trim() === '') {
          console.error('Validation error: Company name is required for company category');
          setFieldErrors({ company: `${requirements?.primaryLabel || 'Company Name'} is required` });
          return;
        }
        console.log('Company category validation passed');
      } else {
        // For individual categories, validate name field
        if (!formData.name || formData.name.trim() === '') {
          console.error('Validation error: Person name is required for individual category');
          setFieldErrors({ name: `${requirements?.primaryLabel || 'Person Name'} is required` });
          return;
        }
        console.log('Individual category validation passed');
      }
      
      if (!submitData.category || submitData.category.trim() === '') {
        console.error('Validation error: Category is required');
        setFieldErrors({ category: 'Category is required' });
        return;
      }
      
      if (!submitData.year || isNaN(submitData.year)) {
        console.error('Validation error: Valid year is required');
        setFieldErrors({ year: 'Valid year is required' });
        return;
      }
      
      console.log('Final submit data:', submitData);
      console.log('Data types:', {
        name: typeof submitData.name,
        category: typeof submitData.category,
        year: typeof submitData.year,
        company: typeof submitData.company,
        title: typeof submitData.title,
        description: typeof submitData.description
      });
      
      await onSave(submitData);

      // Parent handles success toast and modal closing
    } catch (err) {
      console.error('Server error:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      console.error('Error headers:', err.response?.headers);
      console.error('Full error object:', JSON.stringify(err, null, 2));
      
      // Extract error message from response
      let serverErrors = {};

      // Handle different error response structures
      if (err.response?.data) {
        const errorData = err.response.data;

        // Check for field-specific validation errors
        if (errorData.errors && typeof errorData.errors === "object") {
          serverErrors = errorData.errors;
        }
        // Check for array of errors
        else if (Array.isArray(errorData.errors)) {
          errorData.errors.forEach((error) => {
            if (error.field) {
              serverErrors[error.field] = error.message;
            }
          });
        }
      }

      setFieldErrors(serverErrors);
      // Parent handles error toast - don't handle it here to avoid double error messages
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleSubmit}
      title={isEditMode ? "Edit Recipient" : "Add New Recipient"}
      confirmText={isEditMode ? "Update" : "Save"}
      cancelText="Cancel"
      showCancel={true}
      type="info"
      isLoading={isLoading}
      preventCloseOnConfirm={true}
    >
      <div className="space-y-4 text-left">
        {/* Determine if all fields should be shown based on category */}
        {(() => {
          // Get field visibility configuration from service
          const fieldVisibility = getFieldVisibility(formData.category);

          // Get current requirements (fallback if state is not updated)
          const currentRequirements = categoryRequirements || (formData.category ? getCategoryRequirements(formData.category) : null);

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column */}
              <div className="space-y-4">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <Dropdown
                    value={formData.category}
                    onChange={(value) =>
                      handleChange({ target: { name: "category", value } })
                    }
                    options={categories.map((cat) => ({
                      label: cat.label,
                      value: cat.value,
                    }))}
                    placeholder="Select a category"
                    className="block w-full"
                  />
                  {fieldErrors.category && (
                    <p className="mt-2 text-xs text-red-600 flex items-center">
                      <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                      <span>{fieldErrors.category}</span>
                    </p>
                  )}
                </div>

                {/* Dynamic Primary Field - Person Name for individual categories, Company Name for company categories */}
                <div>
                  {fieldVisibility.showPersonName ? (
                    // Individual categories - show Person Name
                    <>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Person Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`block w-full px-3 py-2.5 border ${fieldErrors.name ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all text-sm`}
                        placeholder={fieldVisibility.placeholder?.name || "Enter recipient name"}
                        required
                      />
                      {fieldErrors.name && (
                        <p className="mt-2 text-xs text-red-600 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                          <span>{fieldErrors.name}</span>
                        </p>
                      )}
                    </>
                  ) : (
                    // Company/Organization categories - show Company Name
                    <>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {currentRequirements?.primaryLabel || "Company Name"}{" "}
                        {currentRequirements?.requiredFields?.includes('company') ? 
                          <span className="text-red-500">*</span> : 
                          <span className="text-slate-400 text-xs">(optional)</span>
                        }
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        className={`block w-full px-3 py-2.5 border ${fieldErrors.company ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all text-sm`}
                        placeholder={fieldVisibility.placeholder?.company || "Enter company or organization"}
                      />
                      {fieldErrors.company && (
                        <p className="mt-2 text-xs text-red-600 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                          <span>{fieldErrors.company}</span>
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Year */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    onWheel={(e) => e.target.blur()}
                    min="1900"
                    max={new Date().getFullYear()}
                    pattern="\d{4}"
                    title="Please enter a 4-digit year between 1900 and current year"
                    placeholder="e.g. 2026"
                    className={`block w-full px-3 py-2.5 border ${fieldErrors.year ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all text-sm`}
                    required
                  />
                  {fieldErrors.year && (
                    <p className="mt-2 text-xs text-red-600 flex items-center">
                      <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                      <span>{fieldErrors.year}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                {/* Secondary Field - Company Name for individual categories, empty for company categories */}
                {fieldVisibility.showPersonName && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Company Name{" "}
                      <span className="text-slate-400 text-xs">(optional)</span>
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      className={`block w-full px-3 py-2.5 border ${fieldErrors.company ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all text-sm`}
                      placeholder={fieldVisibility.placeholder?.company || "Enter company or organization"}
                    />
                    {fieldErrors.company && (
                      <p className="mt-2 text-xs text-red-600 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                        <span>{fieldErrors.company}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* Title - Only for individual categories */}
                {fieldVisibility.showTitle && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Title{" "}
                      <span className="text-slate-400 text-xs">(optional)</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      className={`block w-full px-3 py-2.5 border ${fieldErrors.title ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all text-sm`}
                      placeholder={fieldVisibility.placeholder?.title || "Enter designation or role"}
                    />
                    {fieldErrors.title && (
                      <p className="mt-2 text-xs text-red-600 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                        <span>{fieldErrors.title}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Description - Full width */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description{" "}
                  <span className="text-slate-400 text-xs">(optional)</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className={`block w-full px-3 py-2.5 border ${fieldErrors.description ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-teal-500 focus:border-teal-500"} rounded-lg focus:ring-2 outline-none transition-all resize-none text-sm`}
                  placeholder="Short description about the recipient"
                ></textarea>
                {fieldErrors.description && (
                  <p className="mt-2 text-xs text-red-600 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                    <span>{fieldErrors.description}</span>
                  </p>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </Modal>
  );
};

export default RecipientModal;
