import api from "./api";

// Enum values in API format (uppercase with underscores)
export const CATEGORIES = [
  "LIFETIME_ACHIEVEMENT_AWARD",
  "INDUSTRY_PIONEER_AWARD",
  "ENTREPRENEUR_OF_THE_YEAR",
  "YOUNG_ENTREPRENEUR_OF_THE_YEAR",
  "EMINENT_LEADERS_IN_ASIA",
  "OUTSTANDING_LEADERS_IN_ASIA",
  "ASIAS_MOST_INSPIRING_EXECUTIVES",
  "EMERGING_LEADERS_IN_ASIA",
  "ASIAS_MOST_ADMIRABLE_YOUNG_LEADERS",
  "LEADING_TECHNOPRENEURS_IN_ASIA",
  "ASIAS_IMPACT_ADVOCATES",
  "NATION_BUILDER_AWARD",
  "INDUSTRY_CHAMPIONS_OF_THE_YEAR",
  "ASIAS_MOST_INFLUENTIAL_COMPANIES",
  "ASIAS_BEST_PERFORMING_COMPANIES",
  "ASIAS_LEADING_SMES",
  "ASIAS_MOST_PROMISING_SMES",
  "RESPONSIBLE_SMES_IN_ASIA",
  "VISIONARY_STARTUPS_IN_ASIA",
  "INNOVATIVE_TECH_COMPANIES_OF_THE_YEAR",
  "ASIAS_MOST_SUSTAINABLE_COMPANY_OF_THE_YEAR",
  "ASIAS_GREEN_COMPANY_OF_THE_YEAR",
  "TOP_GREEN_COMPANIES_IN_ASIA",
  "TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA",
  "SUSTAINABILITY_RISING_STAR_AWARD",
  "GREEN_INNOVATION_AWARD",
  "GREEN_INITIATIVE_AWARD",
  "ASIAS_MOST_COMMUNITY_CENTRIC_COMPANY_OF_THE_YEAR",
  "TOP_COMMUNITY_CENTRIC_COMPANIES_IN_ASIA",
  "COMMUNITY_COLLABORATION_AWARD",
  "COMMUNITY_INITIATIVE_AWARD",
  "INFLUENTIAL_NGOS_IN_ASIA",
  "INFLUENTIAL_NPOS_IN_ASIA",
  "LANDMARK_HOTELS_IN_ASIA",
  "PREMIER_HOTELS_IN_ASIA",
  "LEADING_HOTELS_IN_ASIA",
  "EMERGING_HOTELS_IN_ASIA",
  "PREMIER_EDUCATIONAL_INSTITUTIONS_IN_ASIA",
  "LEADING_EDUCATIONAL_INSTITUTIONS_IN_ASIA",
  "EMERGING_EDUCATIONAL_INSTITUTIONS_IN_ASIA",
  "PREMIER_HEALTHCARE_PROVIDERS_IN_ASIA",
  "LEADING_HEALTHCARE_PROVIDERS_IN_ASIA",
  "EMERGING_HEALTHCARE_PROVIDERS_IN_ASIA",
  "ASIAS_BEST_WORKPLACE_OF_THE_YEAR",
  "TOP_WORKPLACES_IN_ASIA",
  "INSPIRING_WORKPLACES_IN_ASIA",
];

// Category type information for smart form handling
export const CATEGORY_TYPES = {
  // Individual Awards - Need person name
  INDIVIDUAL: [
    "LIFETIME_ACHIEVEMENT_AWARD",
    "INDUSTRY_PIONEER_AWARD", 
    "ENTREPRENEUR_OF_THE_YEAR",
    "YOUNG_ENTREPRENEUR_OF_THE_YEAR",
    "EMINENT_LEADERS_IN_ASIA",
    "OUTSTANDING_LEADERS_IN_ASIA",
    "ASIAS_MOST_INSPIRING_EXECUTIVES",
    "EMERGING_LEADERS_IN_ASIA",
    "ASIAS_MOST_ADMIRABLE_YOUNG_LEADERS",
    "LEADING_TECHNOPRENEURS_IN_ASIA",
    "ASIAS_IMPACT_ADVOCATES"
  ],
  
  // Company Awards - Need company name
  COMPANY: [
    "ASIAS_MOST_INFLUENTIAL_COMPANIES",
    "ASIAS_BEST_PERFORMING_COMPANIES", 
    "ASIAS_LEADING_SMES",
    "ASIAS_MOST_PROMISING_SMES",
    "RESPONSIBLE_SMES_IN_ASIA",
    "VISIONARY_STARTUPS_IN_ASIA",
    "INNOVATIVE_TECH_COMPANIES_OF_THE_YEAR",
    "ASIAS_MOST_SUSTAINABLE_COMPANY_OF_THE_YEAR",
    "ASIAS_GREEN_COMPANY_OF_THE_YEAR",
    "TOP_GREEN_COMPANIES_IN_ASIA",
    "ASIAS_MOST_COMMUNITY_CENTRIC_COMPANY_OF_THE_YEAR",
    "TOP_COMMUNITY_CENTRIC_COMPANIES_IN_ASIA",
    "ASIAS_BEST_WORKPLACE_OF_THE_YEAR",
    "TOP_WORKPLACES_IN_ASIA",
    "INSPIRING_WORKPLACES_IN_ASIA",
    "LANDMARK_HOTELS_IN_ASIA",
    "PREMIER_EDUCATIONAL_INSTITUTIONS_IN_ASIA",
    "PREMIER_HEALTHCARE_PROVIDERS_IN_ASIA",
    "NATION_BUILDER_AWARD",
    "INDUSTRY_CHAMPIONS_OF_THE_YEAR",
    "TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA",
    "SUSTAINABILITY_RISING_STAR_AWARD"
  ],
  
  // Organization Awards - Need organization name (stored in company field)
  ORGANIZATION: [
    "GREEN_INNOVATION_AWARD",
    "GREEN_INITIATIVE_AWARD", 
    "COMMUNITY_COLLABORATION_AWARD",
    "COMMUNITY_INITIATIVE_AWARD",
    "INFLUENTIAL_NGOS_IN_ASIA",
    "INFLUENTIAL_NPOS_IN_ASIA"
  ]
};

/**
 * Convert category from API format to display format
 * @param {string} apiCategory - Category in API format (e.g., "TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA")
 * @returns {string} - Category in display format (e.g., "Top Sustainability Advocates In Asia")
 */
export const apiToDisplayFormat = (apiCategory) => {
  if (!apiCategory || typeof apiCategory !== 'string') return apiCategory;
  
  return apiCategory
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());
};

/**
 * Convert category from display format to API format
 * @param {string} displayCategory - Category in display format (e.g., "Top Sustainability Advocates In Asia")
 * @returns {string} - Category in API format (e.g., "TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA")
 */
export const displayToApiFormat = (displayCategory) => {
  if (!displayCategory || typeof displayCategory !== 'string') return displayCategory;
  
  return displayCategory
    .replace(/\s+/g, '_')
    .toUpperCase();
};

/**
 * Get category type for a given category name
 * @param {string} categoryName 
 * @returns {'INDIVIDUAL'|'COMPANY'|'ORGANIZATION'}
 */
export const getCategoryType = (categoryName) => {
  if (!categoryName) return 'INDIVIDUAL';
  
  // Convert to API format for consistent comparison
  const apiFormat = displayToApiFormat(categoryName);
  
  // Check INDIVIDUAL categories
  for (const category of CATEGORY_TYPES.INDIVIDUAL) {
    if (apiFormat === category) {
      return 'INDIVIDUAL';
    }
  }
  
  // Check COMPANY categories
  for (const category of CATEGORY_TYPES.COMPANY) {
    if (apiFormat === category) {
      return 'COMPANY';
    }
  }
  
  // Check ORGANIZATION categories
  for (const category of CATEGORY_TYPES.ORGANIZATION) {
    if (apiFormat === category) {
      return 'ORGANIZATION';
    }
  }
  
  return 'INDIVIDUAL'; // Default fallback
};

/**
 * Check if a category requires individual name
 * @param {string} categoryName 
 * @returns {boolean}
 */
export const isIndividualCategory = (categoryName) => {
  return getCategoryType(categoryName) === 'INDIVIDUAL';
};

/**
 * Check if a category requires company/organization name
 * @param {string} categoryName 
 * @returns {boolean}
 */
export const isCompanyCategory = (categoryName) => {
  const type = getCategoryType(categoryName);
  return type === 'COMPANY' || type === 'ORGANIZATION';
};

/**
 * Get field requirements for a category
 * @param {string} categoryName 
 * @returns {object}
 */
export const getCategoryRequirements = (categoryName) => {
  const type = getCategoryType(categoryName);
  
  switch (type) {
    case 'INDIVIDUAL':
      return {
        type: 'INDIVIDUAL',
        requiredFields: ['name'],
        optionalFields: ['title', 'company'],
        primaryLabel: 'Person Name',
        secondaryLabel: 'Company Name',
        placeholder: {
          name: 'Enter person name (required)',
          title: 'Enter job title (optional)',
          company: 'Enter company name (optional)'
        }
      };
    case 'COMPANY':
      return {
        type: 'COMPANY', 
        requiredFields: ['company'],
        optionalFields: ['name', 'title'],
        primaryLabel: 'Company Name',
        secondaryLabel: 'Representative Name',
        placeholder: {
          name: 'Enter representative name (optional)',
          title: 'Enter representative title (optional)', 
          company: 'Enter company name (required)'
        }
      };
    case 'ORGANIZATION':
      return {
        type: 'ORGANIZATION',
        requiredFields: ['company'],
        optionalFields: ['name', 'title'],
        primaryLabel: 'Organization Name',
        secondaryLabel: 'Representative Name',
        placeholder: {
          name: 'Enter representative name (optional)',
          title: 'Enter representative title (optional)',
          company: 'Enter organization name (required)'
        }
      };
    default:
      return {
        type: 'INDIVIDUAL',
        requiredFields: ['name'],
        optionalFields: ['title', 'company'],
        primaryLabel: 'Person Name',
        secondaryLabel: 'Company Name',
        placeholder: {
          name: 'Enter person name (required)',
          title: 'Enter job title (optional)',
          company: 'Enter company name (optional)'
        }
      };
  }
};

export const SORT_FIELDS = ["name", "year", "category", "createdAt"];
export const SORT_ORDERS = ["asc", "desc"];

/**
 * Normalize recipient data for specific categories that have inconsistent data structure
 * @param {Object} recipient - Raw recipient data from API
 * @returns {Object} - Normalized recipient data
 */
export const normalizeRecipientData = (recipient) => {
  if (!recipient) return recipient;

  // Create a copy to avoid mutating original data
  const normalized = { ...recipient };

  // Special handling for "Top Sustainability Advocates in Asia" - company category
  const apiCategory = displayToApiFormat(recipient.category || '');
  if (apiCategory === 'TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA') {
    // This is a company category - ensure proper data structure
    
    // If company field is empty but name has a value, move name to company
    if (!normalized.company && normalized.name) {
      normalized.company = normalized.name;
      normalized.name = null; // Clear name for company categories
    }
    
    // If title contains part of company name, merge it with company
    if (normalized.title && normalized.company && !normalized.company.includes(normalized.title)) {
      // Check if title looks like a company suffix (e.g., "Taiwan", "Inc.", "Ltd")
      const companySuffixes = ['Taiwan', 'Inc.', 'Inc', 'Ltd', 'Ltd.', 'Limited', 'Corp', 'Corporation', 'Co', 'Company'];
      const titleWords = normalized.title.split(' ');
      const isCompanySuffix = titleWords.some(word => 
        companySuffixes.some(suffix => 
          word.toLowerCase().includes(suffix.toLowerCase())
        )
      );
      
      if (isCompanySuffix) {
        // Merge title into company name
        normalized.company = `${normalized.company}, ${normalized.title}`;
      }
      
      // Clear title for company categories
      normalized.title = null;
    }
    
    // Ensure name is null for company categories
    normalized.name = null;
  }

  return normalized;
};

/**
 * Format recipient display information based on available data
 * @param {Object} recipient - The recipient object
 * @returns {Object} Display information with name, subtitle, and avatar
 */
export const formatRecipientDisplay = (recipient) => {
  if (!recipient) {
    return {
      name: 'Unknown Recipient',
      subtitle: 'Unknown Type',
      avatar: '?'
    };
  }

  let name, subtitle, avatar;

  // Determine primary display name
  if (recipient.name && recipient.company) {
    // Individual with company
    name = recipient.name;
    subtitle = `${recipient.title ? recipient.title + ', ' : ''}${recipient.company}`;
    avatar = recipient.name.charAt(0).toUpperCase();
  } else if (recipient.name) {
    // Individual only
    name = recipient.name;
    subtitle = recipient.title || 'Individual Award';
    avatar = recipient.name.charAt(0).toUpperCase();
  } else if (recipient.company) {
    // Company/Organization
    name = recipient.company;
    subtitle = 'Company Award';
    avatar = recipient.company.charAt(0).toUpperCase();
  } else {
    // Fallback
    name = 'Unknown Recipient';
    subtitle = 'Unknown Type';
    avatar = '?';
  }

  return { name, subtitle, avatar };
};

export const pastRecipientsService = {
  /**
   * Get all past recipients with filtering and pagination
   * @param {Object} params
   * @param {string} [params.category]
   * @param {number} [params.year]
   * @param {string} [params.search] - Search by name or company
   * @param {number} [params.page=1]
   * @param {number} [params.limit=10]
   * @param {string} [params.sortBy='year']
   * @param {string} [params.sortOrder]
   * @returns {Promise<Object>}
   */
  getPastRecipients: async ({
    category,
    year,
    search,
    page = 1,
    limit = 10,
    sortBy = "year",
    sortOrder,
  } = {}) => {
    const params = new URLSearchParams();

    if (category) params.append("category", category);
    if (year) params.append("year", year);
    if (search) params.append("search", search);
    if (page) params.append("page", page);
    if (limit) params.append("limit", limit);
    if (sortBy) params.append("sortBy", sortBy);
    if (sortOrder) params.append("sortOrder", sortOrder);

    try {
      const response = await api.get(`/past-recipients?${params.toString()}`);
      return response.data;
    } catch (error) {
      // If the endpoint doesn't exist yet, we can mock it here for development
      if (error.response && error.response.status === 404) {
        return mockGetPastRecipients({
          category,
          year,
          search,
          page,
          limit,
          sortBy,
          sortOrder,
        });
      }
      throw error;
    }
  },

  /**
   * Get a single past recipient by ID
   * @param {string|number} id
   * @returns {Promise<Object>}
   */
  getPastRecipientById: async (id) => {
    try {
      const response = await api.get(`/past-recipients/${id}`);
      return response.data;
    } catch (error) {
      // Mock for dev if needed
      if (error.response && error.response.status === 404) {
        return mockGetPastRecipientById(id);
      }
      throw error;
    }
  },

  /**
   * Create a new past recipient
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  createPastRecipient: async (data) => {
    try {
      const response = await api.post("/past-recipients", data);
      return response.data;
    } catch (error) {
      console.error('API: Create past recipient error:', error);
      console.error('API: Error response:', error.response?.data);
      console.error('API: Error status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Update a past recipient
   * @param {string|number} id
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  updatePastRecipient: async (id, data) => {
    const response = await api.patch(`/past-recipients/${id}`, data);
    return response.data;
  },

  /**
   * Delete a past recipient
   * @param {string|number} id
   * @returns {Promise<void>}
   */
  deletePastRecipient: async (id) => {
    await api.delete(`/past-recipients/${id}`);
  },

  /**
   * Bulk delete past recipients
   * @param {string[]} ids - Array of recipient IDs to delete
   * @returns {Promise<Object>}
   */
  bulkDeletePastRecipients: async (ids) => {
    const response = await api.post('/past-recipients/bulk-delete', { ids });
    return response.data;
  },

  /**
   * Get past recipients statistics
   * @returns {Promise<Object>}
   */
  getStatistics: async () => {
    const response = await api.get('/past-recipients/statistics');
    return response.data;
  },

  /**
   * Import past recipients from CSV
   * @param {Object} data
   * @param {string} data.csvContent - Raw CSV string
   * @param {boolean} [data.skipHeader=true]
   * @param {string} [data.delimiter=',']
   * @returns {Promise<Object>}
   */
  importPastRecipientsCsv: async ({
    csvContent,
    skipHeader = true,
    delimiter = ",",
  }) => {
    const response = await api.post("/past-recipients/import-csv", {
      csvContent,
      skipHeader,
      delimiter,
    });
    return response.data;
  },

  /**
   * Get available years for a specific category
   * @param {string} category - Award category
   * @returns {Promise<string[]>}
   */
  getYearsByCategory: async (category) => {
    const response = await api.get(`/past-recipients/years/${category}`);
    return response.data;
  },

  /**
   * Seed sample past recipients data
   * @returns {Promise<Object>}
   */
  seedSampleData: async () => {
    const response = await api.post('/past-recipients/seed');
    return response.data;
  },

  /**
   * Generate CSV templates for different category types
   * @returns {Object} CSV templates for download
   */
  generateCsvTemplates: () => {
    const templates = {
      individual: {
        filename: 'individual-awards-template.csv',
        content: `name,title,company,category,year,description
John Smith,CEO,Tech Innovations Ltd,ENTREPRENEUR_OF_THE_YEAR,2023,Pioneering leader in sustainable technology
Sarah Chen,Founder,Green Energy Solutions,EMERGING_LEADERS_IN_ASIA,2023,Young entrepreneur driving renewable energy
Michael Wong,CTO,Digital Transformation Corp,LEADING_TECHNOPRENEURS_IN_ASIA,2022,Technology visionary transforming industries`,
        description: 'Template for individual-focused awards (person name required)'
      },
      
      company: {
        filename: 'company-awards-template.csv', 
        content: `name,title,company,category,year,description
,,Sustainable Manufacturing Co,ASIAS_MOST_INFLUENTIAL_COMPANIES,2023,Leading manufacturer with zero-waste production
,,Innovation Tech Startup,VISIONARY_STARTUPS_IN_ASIA,2023,AI-powered solutions for smart cities
,,EcoFriendly Solutions Ltd,TOP_GREEN_COMPANIES_IN_ASIA,2022,Carbon-neutral operations and green products
,,Best Performing Corp,ASIAS_BEST_PERFORMING_COMPANIES,2023,Outstanding financial performance and growth
,,Leading SME Company,ASIAS_LEADING_SMES,2023,Small-medium enterprise with exceptional results`,
        description: 'Template for company-focused awards (company name required, individual name optional)'
      },
      
      organization: {
        filename: 'organization-awards-template.csv',
        content: `name,title,company,category,year,description
,,Environmental Protection Alliance,INFLUENTIAL_NGOS_IN_ASIA,2022,NGO protecting marine ecosystems across Asia
,,Community Development Foundation,COMMUNITY_COLLABORATION_AWARD,2023,Empowering rural communities through education
,,Green Innovation Institute,GREEN_INNOVATION_AWARD,2023,Research institute developing sustainable technologies`,
        description: 'Template for organization-focused awards (organization name required)'
      },
      
      mixed: {
        filename: 'mixed-awards-template.csv',
        content: `name,title,company,category,year,description
John Smith,CEO,Tech Innovations Ltd,ENTREPRENEUR_OF_THE_YEAR,2023,Individual award - person name required
,,Sustainable Manufacturing Co,ASIAS_MOST_INFLUENTIAL_COMPANIES,2023,Company award - only company name needed
Dr. Lisa Park,Environmental Scientist,Climate Research Institute,LEADING_TECHNOPRENEURS_IN_ASIA,2023,Individual sustainability award
,,Top Sustainability Advocate Corp,TOP_SUSTAINABILITY_ADVOCATES_IN_ASIA,2023,Company sustainability advocacy award
,,Renewable Energy Corp,ASIAS_MOST_SUSTAINABLE_COMPANY_OF_THE_YEAR,2023,Company sustainability award
,,Best Performing Enterprise,ASIAS_BEST_PERFORMING_COMPANIES,2023,Top performing company award
,,Leading SME Business,ASIAS_LEADING_SMES,2023,Outstanding small-medium enterprise`,
        description: 'Template showing both individual and company award formats with correct category names'
      }
    };
    
    return templates;
  },

  /**
   * Download CSV template for a specific category type
   * @param {string} templateType - 'individual', 'company', 'organization', or 'mixed'
   */
  downloadCsvTemplate: (templateType = 'mixed') => {
    const templates = pastRecipientsService.generateCsvTemplates();
    const template = templates[templateType] || templates.mixed;
    
    const blob = new Blob([template.content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = template.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  /**
   * Delete all past recipients (SUPERADMIN only)
   * @returns {Promise<Object>} - Result with message and deleted count
   */
  async deleteAllPastRecipients() {
    try {
      const response = await api.delete('/past-recipients/delete-all');
      return response.data;
    } catch (error) {
      console.error('Error deleting all past recipients:', error);
      throw error;
    }
  },
};

// Mock data helper
const mockGetPastRecipients = ({ category, year, search, page, limit }) => {
  // Generate some dummy data
  const allRecipients = Array.from({ length: 50 }).map((_, index) => ({
    id: index + 1,
    name: `Recipient Name ${index + 1}`,
    description: `Description for recipient ${index + 1}`,
    category: CATEGORIES[index % CATEGORIES.length],
    year: 2020 + (index % 5),
    company: `Company ${index + 1}`,
    title: `Award ${index + 1}`,
  }));

  let filtered = allRecipients;

  if (category) {
    filtered = filtered.filter((r) => r.category === category);
  }
  if (year) {
    filtered = filtered.filter((r) => r.year === Number(year));
  }
  if (search) {
    const lowerSearch = search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.name.toLowerCase().includes(lowerSearch) ||
        r.company.toLowerCase().includes(lowerSearch),
    );
  }

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = filtered.slice(startIndex, endIndex);

  return {
    data: paginatedItems,
    meta: {
      total: filtered.length,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(filtered.length / limit),
    },
  };
};

const mockGetPastRecipientById = (id) => {
  const numericId = Number(id);
  return {
    id: numericId,
    name: `Recipient Name ${numericId}`,
    description: `Description for recipient ${numericId}`,
    category: CATEGORIES[numericId % CATEGORIES.length],
    year: 2020 + (numericId % 5),
    company: `Company ${numericId}`,
    title: `Award ${numericId}`,
  };
};
