import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import '@fortawesome/fontawesome-free/css/all.min.css';

const PDFTest = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateWinnerReport = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:3000/pdf/test/combined-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cover_image: "http://localhost:3000/public/images/Page1.png",
          winner_name: "John Doe",
          award_category: "Asia's Most Inspiring Executive",
          award_category_short: "ASIA'S MOST ADMIRABLE\nYOUNG LEADERS",
          year: 2026,
          ai_content_section_1: "The ACES Council is honored to recognize John Doe for his exceptional leadership and transformative impact in the business community. His visionary approach to sustainable growth and commitment to excellence has set new standards in the industry. Through innovative strategies and unwavering dedication, he has demonstrated the qualities that define true leadership in today's dynamic business environment.",
          past_recipients: "2025: Sarah Johnson (Tech Innovations Inc.)\n2024: Michael Chen (Global Solutions Ltd.)\n2023: Emily Rodriguez (Future Enterprises)\n2022: David Kim (Innovation Partners)\n2021: Lisa Anderson (Strategic Ventures)",
          award_badge: "http://localhost:3000/public/images/badges/Badge.png",
          event_image: "http://localhost:3000/public/images/events/categoryimage.png",
          company_name: "Tech Innovations Inc.",
          page3_image: "http://localhost:3000/public/images/Page3.png",
          message_title: "INNOVATING FOR A SUSTAINABLE FUTURE",
          intro_paragraph: "At the ACES Awards 2026, we honour leaders and organisations who are not just moving ahead, but doing so with intention. This year's theme, Leading with Purpose, reflects a powerful shift taking place across Asia - where growth is measured not only by success, but by significance. Our winners this year embody this shift. They lead with vision, responsibility and integrity, proving that purpose-driven leadership is the true foundation of lasting impact.",
          message_paragraph_1: "It is my honour to congratulate you, John Doe, on being named one of Asia's Most Admirable Young Leaders.",
          message_paragraph_2: "Your determination to reinvent hospitality in your industry, and your courage to step into an industry with no prior background, is a true testament to your vision and resilience.",
          message_paragraph_3: "From creating innovative solutions to your bold steps into education, sustainability, and community initiatives, your journey reflects what it means to lead with heart, purpose, and foresight.",
          message_paragraph_4: "This award celebrates not only your remarkable achievements but also your unwavering commitment to creating meaningful impact across business and society. I look forward to celebrating you in November."
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (err) {
      setError(err.message || 'Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'category-title-test.pdf';
      link.click();
    }
  };

  const clearPDF = () => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl('');
    }
  };

  return (
    <div className="flex h-screen text-slate-700 bg-slate-50">
      <Sidebar sidebarOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">PDF Template Test</h1>
              <p className="text-sm text-slate-500 mt-1">Test and preview PDF templates</p>
            </div>

            {/* Control Panel */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Generate Winner Report</h2>
              
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={generateWinnerReport}
                  disabled={loading}
                  className="flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-file-pdf mr-2"></i>
                      Generate Winner Report PDF
                    </>
                  )}
                </button>

                {pdfUrl && (
                  <>
                    <button
                      onClick={downloadPDF}
                      className="flex items-center px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      <i className="fa-solid fa-download mr-2"></i>
                      Download PDF
                    </button>

                    <button
                      onClick={clearPDF}
                      className="flex items-center px-6 py-3 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <i className="fa-solid fa-xmark mr-2"></i>
                      Clear
                    </button>
                  </>
                )}
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-circle-exclamation text-red-500 mr-2"></i>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                  <p className="text-xs text-red-600 mt-2">
                    Make sure your backend is running on http://localhost:3000
                  </p>
                </div>
              )}
            </div>

            {/* PDF Preview */}
            {pdfUrl && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">PDF Preview</h2>
                  <div className="flex items-center space-x-2 text-sm text-slate-500">
                    <i className="fa-solid fa-circle-check text-green-500"></i>
                    <span>PDF Generated Successfully</span>
                  </div>
                </div>
                <div className="p-6 bg-slate-50">
                  <iframe
                    src={pdfUrl}
                    className="w-full border border-slate-200 rounded-lg shadow-sm"
                    style={{ height: '800px' }}
                    title="PDF Preview"
                  />
                </div>
              </div>
            )}

            {/* Instructions */}
            {!pdfUrl && !loading && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-start">
                  <i className="fa-solid fa-circle-info text-blue-500 mt-1 mr-3"></i>
                  <div>
                    <h3 className="text-sm font-semibold text-blue-900 mb-2">How to Use</h3>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>1. Make sure your backend is running on port 3000</li>
                      <li>2. Click "Generate Winner Report PDF" to create a 2-page PDF</li>
                      <li>3. The PDF will be generated and displayed below</li>
                      <li>4. Use the Download button to save the PDF</li>
                      <li>5. Use the Clear button to remove the preview</li>
                    </ul>
                    <div className="mt-4 p-3 bg-blue-100 rounded border border-blue-300">
                      <p className="text-xs font-mono text-blue-800">
                        Endpoint: http://localhost:3000/pdf/test/combined-report
                      </p>
                      <p className="text-xs text-blue-700 mt-2">
                        Generates: Page 1 (Cover Image) + Page 2 (Content Layout)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Template Info */}
            <div className="mt-6 bg-white rounded-lg border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Report Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">Report Type:</span>
                  <span className="ml-2 font-medium text-slate-900">Winner Report (2 Pages)</span>
                </div>
                <div>
                  <span className="text-slate-500">Size:</span>
                  <span className="ml-2 font-medium text-slate-900">A4 (210mm × 297mm)</span>
                </div>
                <div>
                  <span className="text-slate-500">Winner:</span>
                  <span className="ml-2 font-medium text-slate-900">John Doe</span>
                </div>
                <div>
                  <span className="text-slate-500">Category:</span>
                  <span className="ml-2 font-medium text-slate-900">Asia's Most Inspiring Executive</span>
                </div>
                <div>
                  <span className="text-slate-500">Year:</span>
                  <span className="ml-2 font-medium text-slate-900">2026</span>
                </div>
                <div>
                  <span className="text-slate-500">Pages:</span>
                  <span className="ml-2 font-medium text-slate-900">Page 1 (Cover) + Page 2 (Content)</span>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default PDFTest;
