import api from './api';

/**
 * Upload Service
 * Handles all image upload API calls to Cloudinary
 */

/**
 * Upload a single image
 * @param {File} file - Image file
 * @param {string} folder - Cloudinary folder (e.g., 'aces-awards/winners')
 * @returns {Promise} Upload result with URL
 */
export const uploadImage = async (file, folder = 'aces-awards/winners') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await api.post('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Upload multiple images
 * @param {File[]} files - Array of image files
 * @param {string} folder - Cloudinary folder
 * @returns {Promise} Upload results with URLs
 */
export const uploadImages = async (files, folder = 'aces-awards/winners') => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  formData.append('folder', folder);

  const response = await api.post('/upload/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Upload base64 image
 * @param {string} base64String - Base64 encoded image
 * @param {string} folder - Cloudinary folder
 * @returns {Promise} Upload result with URL
 */
export const uploadBase64Image = async (base64String, folder = 'aces-awards/winners') => {
  const response = await api.post('/upload/base64', {
    base64String,
    folder,
  });
  return response.data;
};

/**
 * Extract text from document (PDF, Word, TXT)
 * @param {File} file - Document file
 * @returns {Promise} Extracted text result
 */
export const extractTextFromDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await api.post('/upload/extract-text', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete an image from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise} Deletion result
 */
export const deleteImage = async (publicId) => {
  const response = await api.delete(`/upload/${publicId}`);
  return response.data;
};

/**
 * Helper: Convert File to base64
 * @param {File} file - Image file
 * @returns {Promise<string>} Base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Helper: Compress image before upload
 * @param {File} file - Image file
 * @param {number} maxWidth - Maximum width (default: 1920)
 * @param {number} maxHeight - Maximum height (default: 1920)
 * @param {number} quality - Image quality 0-1 (default: 0.8)
 * @returns {Promise<File>} Compressed image file
 */
export const compressImage = (file, maxWidth = 1920, maxHeight = 1920, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions while maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Canvas to Blob conversion failed'));
              return;
            }
            
            // Create a new File object with the compressed blob
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            
            resolve(compressedFile);
          },
          file.type,
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
  });
};

/**
 * Upload multiple images in parallel with compression
 * @param {Object} images - Object with image files { photo: File, logo: File }
 * @param {Object} folders - Object with folder paths { photo: string, logo: string }
 * @returns {Promise<Object>} Upload results { photoUrl: string, logoUrl: string }
 */
export const uploadImagesParallel = async (images, folders) => {
  const uploadPromises = [];
  const results = {};
  
  // Compress and upload photo
  if (images.photo) {
    const uploadPhotoPromise = (async () => {
      try {
        const compressedPhoto = await compressImage(images.photo, 1024, 1024, 0.70);
        const photoResult = await uploadImage(compressedPhoto, folders.photo);
        results.photoUrl = photoResult.url;
      } catch (error) {
        throw new Error('Failed to upload winner photo');
      }
    })();
    uploadPromises.push(uploadPhotoPromise);
  }
  
  // Compress and upload logo
  if (images.logo) {
    const uploadLogoPromise = (async () => {
      try {
        const compressedLogo = await compressImage(images.logo, 512, 512, 0.60);
        const logoResult = await uploadImage(compressedLogo, folders.logo);
        results.logoUrl = logoResult.url;
      } catch (error) {
        throw new Error('Failed to upload company logo');
      }
    })();
    uploadPromises.push(uploadLogoPromise);
  }
  
  // Wait for all uploads to complete
  await Promise.all(uploadPromises);
  
  return results;
};

/**
 * Test if OpenAI can read content from uploaded files
 * @param {string[]} fileIds - Array of OpenAI file IDs
 * @param {string} apiKey - OpenAI API key
 * @returns {Promise<Object>} Test results with extracted content preview
 */
export const testOpenAIFileReadability = async (fileIds, apiKey) => {
  try {
    // Create a thread with the files and a more direct prompt
    const threadResponse = await fetch('https://api.openai.com/v1/threads', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'assistants=v2',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: `I have uploaded ${fileIds.length} PDF file(s). Please analyze each file thoroughly and tell me:

1. What text content you can see (extract key sentences, headings, paragraphs)
2. What images, photos, or graphics you can see (describe them)
3. What tables, charts, or data you can see (describe the structure and data)
4. Any other visual elements (logos, signatures, stamps, etc.)

For each file, provide a detailed summary of ALL content you can extract. If the files contain scanned images or pictures, use your vision capabilities to read the text from the images.

Be specific and detailed - I need to verify you can actually read and understand the content.`,
            attachments: fileIds.map(fileId => ({
              file_id: fileId,
              tools: [{ type: 'file_search' }],
            })),
          },
        ],
      }),
    });
    
    if (!threadResponse.ok) {
      const error = await threadResponse.json();
      throw new Error(`Failed to create thread: ${error.error?.message || threadResponse.statusText}`);
    }
    
    const thread = await threadResponse.json();
    
    // Create a temporary assistant with better instructions
    const assistantResponse = await fetch('https://api.openai.com/v1/assistants', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'assistants=v2',
      },
      body: JSON.stringify({
        name: 'PDF Content Analyzer',
        instructions: `You are a PDF content analyzer with vision capabilities. Your job is to:
1. Read and extract ALL text from PDFs, including text in images (OCR)
2. Describe all images, photos, charts, and graphics you see
3. Extract data from tables and structured content
4. Identify logos, signatures, stamps, and other visual elements
5. Provide detailed, specific information about what you can see

Be thorough and specific. If you see text in an image, extract it. If you see a chart, describe the data. If you see a photo, describe what's in it.`,
        model: 'gpt-4o',
        tools: [{ type: 'file_search' }],
      }),
    });
    
    if (!assistantResponse.ok) {
      throw new Error('Failed to create assistant');
    }
    
    const assistant = await assistantResponse.json();
    
    // Run the assistant
    const runResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/runs`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'assistants=v2',
      },
      body: JSON.stringify({
        assistant_id: assistant.id,
        temperature: 0.3,
      }),
    });
    
    if (!runResponse.ok) {
      throw new Error('Failed to start run');
    }
    
    const run = await runResponse.json();
    
    // Poll for completion (max 60 seconds for file processing)
    let runStatus = run;
    let attempts = 0;
    const maxAttempts = 60;
    
    while (runStatus.status !== 'completed' && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Check every 2 seconds
      
      const statusResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/runs/${run.id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'OpenAI-Beta': 'assistants=v2',
        },
      });
      
      runStatus = await statusResponse.json();
      attempts++;
      
      if (runStatus.status === 'failed' || runStatus.status === 'cancelled' || runStatus.status === 'expired') {
        throw new Error(`Run ${runStatus.status}: ${runStatus.last_error?.message || 'Unknown error'}`);
      }
    }
    
    if (runStatus.status !== 'completed') {
      throw new Error('Analysis timed out - files may be too large or complex');
    }
    
    // Get the messages
    const messagesResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/messages`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'OpenAI-Beta': 'assistants=v2',
      },
    });
    
    const messages = await messagesResponse.json();
    const assistantMessage = messages.data.find(msg => msg.role === 'assistant');
    
    let extractedContent = 'No content extracted - files may be empty or unreadable';
    if (assistantMessage && assistantMessage.content[0]?.text) {
      extractedContent = assistantMessage.content[0].text.value;
    }
    
    // Clean up
    try {
      await fetch(`https://api.openai.com/v1/assistants/${assistant.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'OpenAI-Beta': 'assistants=v2',
        },
      });
      
      await fetch(`https://api.openai.com/v1/threads/${thread.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'OpenAI-Beta': 'assistants=v2',
        },
      });
    } catch (cleanupError) {
      // Cleanup failed silently
    }
    
    // Check if content was actually extracted
    const hasContent = extractedContent.length > 100 && 
                      !extractedContent.includes("wasn't able to extract") &&
                      !extractedContent.includes("didn't return any specific results");
    
    return {
      success: hasContent,
      extractedContent,
      fileCount: fileIds.length,
      warning: hasContent ? null : 'Limited or no content extracted - files may be empty, corrupted, or need better quality',
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Verify uploaded files in OpenAI
 * @param {string[]} fileIds - Array of OpenAI file IDs
 * @param {string} apiKey - OpenAI API key
 * @returns {Promise<Object[]>} File details from OpenAI
 */
export const verifyOpenAIFiles = async (fileIds, apiKey) => {
  try {
    const verifyPromises = fileIds.map(async (fileId) => {
      const response = await fetch(`https://api.openai.com/v1/files/${fileId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to verify file ${fileId}`);
      }
      
      return await response.json();
    });
    
    const results = await Promise.all(verifyPromises);
    
    return results;
  } catch (error) {
    throw error;
  }
};

/**
 * Upload PDFs to OpenAI via backend (FASTER - uses server bandwidth)
 * @param {File[]} files - Array of PDF files
 * @param {Function} onProgress - Progress callback (optional)
 * @returns {Promise<Object>} Upload results with file IDs
 */
export const uploadPdfsViaBackend = async (files, onProgress) => {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    
    // Upload to backend, which will upload to OpenAI
    const response = await api.post('/upload/pdfs-to-openai', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          onProgress(progress);
        }
      },
    });
    
    return response.data;
  } catch (error) {
    throw new Error(`Backend upload failed: ${error.response?.data?.message || error.message}`);
  }
};

/**
 * Upload PDFs directly to OpenAI from frontend (SLOWER - uses client bandwidth)
 * @param {File[]} files - Array of PDF files
 * @param {string} apiKey - OpenAI API key
 * @param {Function} onProgress - Progress callback (optional)
 * @returns {Promise<Object>} Upload results with file IDs
 */
export const uploadPdfsToOpenAIDirectly = async (files, apiKey, onProgress) => {
  try {
    // Validate API key
    if (!apiKey || typeof apiKey !== 'string') {
      throw new Error('Invalid OpenAI API key provided');
    }
    
    const cleanApiKey = apiKey.trim().replace(/^["']|["']$/g, ''); // Remove quotes and trim
    
    // Upload files directly without compression to preserve PDF content integrity
    const uploadPromises = files.map(async (file, index) => {
      const formData = new FormData();
      formData.append('file', file);
      // Explicitly ensure 'assistants' has no whitespace
      const purpose = 'assistants';
      formData.append('purpose', purpose.trim());
      
      const response = await fetch('https://api.openai.com/v1/files', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${cleanApiKey}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        
        // Check if it's a file size issue
        if (file.size > 512 * 1024 * 1024) {
          throw new Error(`File ${file.name} is too large (${(file.size / 1024 / 1024).toFixed(2)} MB). OpenAI has a 512MB limit.`);
        }
        
        throw new Error(`Failed to upload ${file.name}: ${error.error?.message || response.statusText}`);
      }
      
      const result = await response.json();
      
      if (onProgress) {
        onProgress(Math.round(((index + 1) / files.length) * 100));
      }
      
      return {
        fileId: result.id,
        fileName: file.name,
        fileSize: file.size,
        status: 'uploaded',
      };
    });
    
    const results = await Promise.all(uploadPromises);
    
    return {
      files: results,
      count: results.length,
      message: 'PDFs uploaded successfully to OpenAI',
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Upload multiple PDFs to OpenAI (via backend - for smaller files)
 * @param {File[]} files - Array of PDF files
 * @param {Function} onProgress - Progress callback (optional)
 * @returns {Promise<Object>} Upload results with file IDs
 */
export const uploadPdfsToOpenAI = async (files, onProgress) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  try {
    const response = await api.post('/upload/pdfs-to-openai', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
    
    return response.data;
  } catch (error) {
    throw error;
  }
};

