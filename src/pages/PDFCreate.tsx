import {
  useRef,
  useState,
  useEffect,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setCredentials } from "../store/slices/authSlice";
import {
  loadPastRecipientsByCategory,
  updatePastRecipient as updatePastRecipientRedux,
  createPastRecipient as createPastRecipientRedux,
  selectPastRecipientsByCategory,
  selectPastRecipientsLoading,
  selectPastRecipientsError,
  selectPastRecipientsLastUpdated,
} from "../store/slices/pastRecipientsSlice";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import PdfPreviewFrame from "../components/PdfPreviewFrame";
import PdfDocument, {
  type PdfData,
  type EvaluationParam,
  Page1Cover as LeadershipPage1Cover,
  Page2Header as LeadershipPage2Header,
  Page3Intro as LeadershipPage3Intro,
  Page4Highlights as LeadershipPage4Highlights,
  Page5Bars as LeadershipPage5Bars,
  Page6Parameters as LeadershipPage6Parameters,
  Page7Parameters as LeadershipPage7Parameters,
  Page8Join as LeadershipPage8Join,
  Page9Placeholder as LeadershipPage9Placeholder,
  Page10 as LeadershipPage10,
  Page11 as LeadershipPage11,
  Page12 as LeadershipPage12,
  Page13 as LeadershipPage13,
  Page14 as LeadershipPage14,
  Page15 as LeadershipPage15,
  Page16 as LeadershipPage16,
  Page17 as LeadershipPage17,
} from "../PdfDocument";
import {
  Page1Cover as EnterprisePage1Cover,
  Page2Header as EnterprisePage2Header,
  Page3Intro as EnterprisePage3Intro,
  Page4Highlights as EnterprisePage4Highlights,
  Page5Bars as EnterprisePage5Bars,
  Page6Parameters as EnterprisePage6Parameters,
  Page7Parameters as EnterprisePage7Parameters,
  Page8Join as EnterprisePage8Join,
  Page9Placeholder as EnterprisePage9Placeholder,
  Page10 as EnterprisePage10,
  Page11 as EnterprisePage11,
  Page12 as EnterprisePage12,
  Page13 as EnterprisePage13,
  Page14 as EnterprisePage14,
  Page15 as EnterprisePage15,
  Page16 as EnterprisePage16,
  Page17 as EnterprisePage17,
} from "../components/templates/EnterpriseTemplate";
import SustainabilityTemplate, {
  Page1Cover as SusPage1Cover,
  Page2Header as SusPage2Header,
  Page3Intro as SusPage3Intro,
  Page4Highlights as SusPage4Highlights,
  Page5Bars as SusPage5Bars,
  DynamicParameterPages as SusDynamicParameterPages,
  Page8Join as SusPage8Join,
  Page9Placeholder as SusPage9Placeholder,
  Page10 as SusPage10,
  Page11 as SusPage11,
  Page12 as SusPage12,
  Page13 as SusPage13,
  Page14 as SusPage14,
  Page15 as SusPage15,
  Page16 as SusPage16,
  Page17 as SusPage17,
} from "../components/templates/SustainabilityTemplate";

import {
  NonWinnerCover,
  NonWinnerPage2,
  NonWinnerPage3,
  NonWinnerPage4,
  NonWinnerPage5,
  NonWinnerPage6,
  NonWinnerPage7,
  getNonWinnerPageTwoFallbacks,
  DEFAULT_NON_WINNER_CATEGORY_APPLIED,
  DEFAULT_NON_WINNER_PAGE_TWO_TITLE,
  DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_HEADING,
  DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_TEXT,
  DEFAULT_NON_WINNER_EVALUATION_LIST_HEADING,
  DEFAULT_NON_WINNER_EVALUATION_LIST_ITEMS,
  DEFAULT_NON_WINNER_EVALUATION_MID_HEADING,
  DEFAULT_NON_WINNER_EVALUATION_MID_TEXT,
  DEFAULT_NON_WINNER_EVALUATION_FINAL_HEADING,
  DEFAULT_NON_WINNER_EVALUATION_FINAL_TEXT,
} from "../components/templates/NonWinnerTemplate";
import { exportPdfFromElement } from "../utils/exportPdf";
import {
  getWinnerPdfData,
  getWinners,
  generateWinnerAiContent,
  updateWinnerPdfContent,
} from "../services/winnersService";
import {
  pastRecipientsService,
  getCategoryRequirements,
  normalizeRecipientData,
} from "../services/pastRecipientsService";
import { authService } from "../services/authService";
import { uploadImage, uploadImagesParallel } from "../services/uploadService";
import api from "../services/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import FileUpload, { FileUploadRef } from "../components/FileUpload";
import ImageCropModal from "../components/ImageCropModal";
import Dropdown from "../components/Dropdown";
import RefinementModal from "../components/RefinementModal";
import AIInput from "../components/AIInput";
import TemplateSelectionModal from "../components/TemplateSelectionModal";
import PDFSkeletonLoader from "../components/skeletons/PDFSkeletonLoader";
import { refineWinnerContent } from "../services/winnersService";
import { formatEnumLabel, toEnumFormat } from "../utils/textFormat";
import {
  applyProfileImageBackground,
  processProfileImageFile,
} from "../utils/profileImageProcessing";
import { toast } from "sonner";

const PROFILE_IMAGE_BG_WHITE = "#ffffff";
const PROFILE_IMAGE_BG_BLACK = "#000000";

const DEFAULT_OFFICIAL_STATEMENT_ENTERPRISE = `The ACES Council proudly recognizes Santan Food Services as the recipient of the Industry Champions of the Year Award. 

Emerging from its origins as AirAsia’s inflight catering arm, Santan has evolved into a regional powerhouse championing Southeast Asian cuisine both in the skies and on the ground. Through an innovative approach to affordability, scalability, and authentic cultural experiences, Santan exemplifies the true spirit of industry leadership. Its journey reflects a powerful balance of vision, operational excellence, and customer-centric innovation — qualities that make Santan a true champion in advancing culinary traditions while setting new benchmarks for excellence in the food services sector.`;
const DEFAULT_PAST_RECIPIENTS_ENTERPRISE = [
  {
    year: "2024",
    entries: [
      `Globe Telecom, Inc.
       Home Credit Philippines (HC Consumer
       Finance Philippines, Inc.
       Medeze Group Public Company Limited`,
    ],
  },
  {
    year: "2023",
    entries: [
      "China Aviation Oil (Singapore) Corporation Ltd Lao Telecommunication Public Company  PT Unilever Indonesia Sun Life of Canada (Philippines), Inc.",
    ],
  },
  {
    year: "2022",
    entries: [
      "AIA Singapore Pte Ltd AstraZeneca (Thailand) Limited BDO Unibank, Inc. Central Restaurants Group Co., Ltd",
    ],
  },
];
const DEFAULT_PRESIDENT_MESSAGE_ENTERPRISE = `It is my privilege to congratulate Santan Food Services on being conferred the Industry Champions of the Year Award.

 Santan’s evolution from delighting millions of passengers with Pak Nasser’s Nasi Lemak to becoming a key player in ASEAN’s food services industry reflects bold vision and strong execution. You have redefined inflight dining while expanding into cafes, catering, and ready-to-eat solutions. By preserving authentic Southeast Asian flavors with affordability, you demonstrate both operational excellence and a commitment to cultural preservation.
 
 Through innovations in central kitchens, retail expansion, and freeze-dried coffee technology, you’ve set new industry benchmarks. This award honors not only Santan’s past achievements but also the promise of future growth as a brand carrying ASEAN flavors worldwide. 
 
 I look forward to honoring you at our awards ceremony this November.`;
const DEFAULT_PAGE_SIX_PARAMS_ENTERPRISE: EvaluationParam[] = [
  {
    title: "Market Leadership",
    text: "A dominant ASEAN inflight and ready-to-eat food brand with over 600M passengers served.",
    color: "green",
  },
  {
    title: "Innovation",
    text: "Pioneering freeze-dried coffee and diverse ready-to-eat meals tailored to modern lifestyles.",
    color: "green",
  },
  {
    title: "Sustainability",
    text: "Focus on reducing waste, affordability, and scalable food solutions for long-term impact",
    color: "green",
  },
  {
    title: "Market Growth",
    text: "Positioned to capture ASEAN’s rising demand for inflight dining, readyto-eat meals, and retail food solutions, supported by strong brandrecognition and operational excellence.",
    color: "gold",
  },
];
const DEFAULT_PAGE_SEVEN_PARAMS_ENTERPRISE: EvaluationParam[] = [
  {
    title: "Talent Development",
    text: "Building a skilled regional workforce of 400+ employees across multiple countries.",
    color: "gold",
  },
  {
    title: "Operational Excellence",
    text: "Central kitchen supply chain ensures efficiency, consistency, and cost effectiveness.",
    color: "green",
  },
  {
    title: "Corporate Governance",
    text: "Subsidiary of Capital A Berhad, aligned with robust corporate standards and compliance.",
    color: "green",
  },
  {
    title: "Resilience",
    text: "Successfully adapted beyond inflight services into retail, catering, and RTE segments, thriving even amid industry disruptions",
    color: "green",
  },
];
const DEFAULT_OFFICIAL_STATEMENT = `The ACES Council proudly recognises Yu-Wei Liew as the winner of THE ACES AWARDS 2025 Asia's Most Admirable Young Leaders. His journey from engineering to entrepreneurship reflects courage, resilience, and vision. At just 29, he founded and led WEIL Hotel, building a hospitality brand that has grown into an icon of sustainability, innovation, and purposeful service. His ventures into education and community upliftment further demonstrate a leadership style grounded in values, growth, and impact. Yu-Wei Liew represents a new generation of Asian leaders who are reshaping industries while staying deeply committed to people and purpose.`;

const DEFAULT_PRESIDENT_MESSAGE = `It is my honour to congratulate you, Yu-Wei, on being named one of Asia's Most Admirable Young Leaders.
Your determination to reinvent hospitality in Ipoh, and your courage to step into an industry with no prior background, is a true testament to your vision and resilience.
From creating WEIL Hotel to your bold steps into education, sustainability, and community initiatives, your journey reflects what it means to lead with heart, purpose, and foresight.
This award celebrates not only your remarkable achievements but also your unwavering commitment to creating meaningful impact across business and society.
I look forward to celebrating you in November.`;

const DEFAULT_PAST_RECIPIENTS = [
  {
    year: "2024",
    entries: [
      "Dato' Idzham Mohd Hashim, President & CEO, Iskandar Investment Berhad",
      "Unggul Ananta - Co-Founder and Chief Executive Officer, PT Olahkarsa Inovasi Indonesia",
      "Rex Wallen Tan, Chief Financial Officer & Chief Technology Officer, Southville International School and Colleges",
    ],
  },
  {
    year: "2023",
    entries: [
      "Kelvin Lester King Lee, Commissioner, Securities and Exchange Commission Philippines",
    ],
  },
];

const DEFAULT_PAGE_FOUR_HIGHLIGHTS = [
  {
    title: "Sustainability Pioneer",
    text: "Introduced Perak's first hotel-based food composting system, eliminated single-use plastics, and championed eco-friendly operations that set new industry standards.",
  },
  {
    title: "Education Advocate",
    text: "Established P.I.T.H. Kindergarten, bringing Finnish pedagogy to early childhood learning and creating an impactful education platform for young children.",
  },
  {
    title: "Crisis Leadership",
    text: "Led WEIL Hotel through the challenges of COVID-19, retaining his workforce and sustaining vendor relationships while steering the business toward recovery.",
  },
  {
    title: "Regional Expansion",
    text: "Launched digital loyalty programmes, catering ventures, and external hotel management contracts, marking the start of WEIL's regional brand presence.",
  },
];

const DEFAULT_PAGE_FOUR_FEATURE_TITLE = "Entrepreneurial Vision";
const DEFAULT_PAGE_FOUR_FEATURE_TEXT =
  "Founded WEIL Hotel at just 29 years old, building it into Ipoh's leading five-star hotel and transforming a family venture into a regional benchmark.";

const DEFAULT_PAGE_FOUR_HIGHLIGHTS_ENTERPRISE = [
  {
    title: "Operational Excellence",
    text: "Central kitchen model ensures cost efficiency, scalability, and quality control.",
  },
  {
    title: "Innovation in Products",
    text: "Pioneering ready-to-eat meals and advanced freeze-dried coffee technology.",
  },
  {
    title: "Cultural Leadership",
    text: "Showcasing authentic Southeast Asian cuisine to millions of travelers and diners.",
  },
  {
    title: "Sustainability & Value",
    text: "Commitment to affordability, reduced waste, and accessible premium dining",
  },
];

const DEFAULT_PAGE_FOUR_FEATURE_TITLE_ENTERPRISE = "Regional Expansion";
const DEFAULT_PAGE_FOUR_FEATURE_TEXT_ENTERPRISE =
  "From inflight food services to multichannel distribution through cafes, restaurants and catering across ASEAN.";

const DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY = `Yu-Wei Liew, Managing Director of Weil Resources Sdn Bhd, is redefining what it means to be a new-generation leader in Asia. His career blends courage, innovation, and resilience, shaped by engineering precision from Imperial College London and hospitality artistry from École Hôtelière de Lausanne. At 29, he took the bold leap of founding WEIL Hotel, which within months rose to the top of Ipoh's hospitality market. A decade on, WEIL has become a benchmark for sustainability and service, honoured with accolades including Best City Hotel 2024 and multiple international awards.
But Yu-Wei's ambitions stretch beyond hospitality. He launched P.I.T.H. Kindergarten to reimagine early childhood education with Finnish pedagogy, and pioneered ESG practices such as food composting and plastic-free operations. His ventures into catering, ready-to- eat products, and hotel management signal a forward-looking vision to scale WEIL into a lifestyle brand. Grounded in humility, empowerment, and foresight, Yu-Wei embodies the rise of leaders who balance business excellence with purposeful impact, proving that everyday can indeed be extraordinary.`;

const DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY_ENTERPRISE = `Santan Food Services has carved a distinctive path in the food and beverage industry, rising from its beginnings as AirAsia Café to become one of ASEAN’s most recognised champions of inflight and ground-based dining. With over 600 million passengers served and expansion into catering, retail, and ready-to-eat markets, Santan embodies the spirit of growth through innovation and cultural authenticity. Its strong ASEAN identity, paired with a mission to provide Good Food, Good Coffee, Good Value, has cemented its role as a trusted leader in shaping regional food solutions. 
Backed by strategic vision and operational discipline, Santan continues to innovate while delivering high-quality, accessible dining experiences. The company’s expansion into retail outlets, convenience stores, and corporate catering demonstrates its ability to anticipate consumer trends and respond with agility. Its achievements in customer satisfaction, market leadership, and sustainable practices affirm why Santan Food Services has rightfully earned the Industry Champions of the Year Award.`;

const DEFAULT_PAGE_SIX_PARAMS: EvaluationParam[] = [
  {
    title: "Visionary Leadership",
    text: "Yu-Wei articulates a clear long-term vision and has built WEIL into a purpose-led brand that inspires, enlivens, and enriches the guest and community experience. His bold step of founding a five-star city hotel in Ipoh at 29 shows remarkable foresight. The decade since reflects momentum, discipline, and ambition to scale.",
    color: "green",
  },
  {
    title: "Decision Making",
    text: "He makes timely, values-aligned calls in high-pressure contexts, including stepping into operations leadership during the pre-opening transition and retaining staff during the pandemic. Investments such as food composting and water filtration balanced cost, brand value, and ESG outcomes. His decisions consistently turn intention into measurable results.",
    color: "green",
  },
  {
    title: "Ethical Standards",
    text: "Governance, transparency, and fairness are embedded through ESG audits, supplier dialogues, and structures that reinforce accountability. He treats outsourced workers with inclusion and care equal to full-time staff, reflecting principled leadership. Ethical intent is backed by clear policies and visible practice across daily operations.",
    color: "green",
  },
  {
    title: "Communication Skills",
    text: "Yu-Wei communicates a compelling brand purpose that his teams can act on, translating strategy into service standards and cultural programmes. He engages associates, partners, and the wider community with clarity and consistency. Expanding external thought leadership will further amplify his influence regionally and internationally.",
    color: "gold",
  },
];

const DEFAULT_PAGE_SEVEN_PARAMS: EvaluationParam[] = [
  {
    title: "Innovative Thinking",
    text: "He pioneered Perak's first hotel-based food composting system, removed single-use plastics through in-room filtration, and introduced co-working spaces, catering, and ready-to-eat lines. His innovations solve real problems while creating guest value and advancing sustainability. New management contracts also signal innovation in business model and growth strategy.",
    color: "gold",
  },
  {
    title: "Team Development",
    text: "Shows exceptional commitment to developing talent and building high-performing teams. Their leadership approach focuses on empowering others, providing mentorship, and creating environments where individuals can thrive and contribute their best work while fostering collaboration and continuous learning throughout the organization.",
    color: "green",
  },
  {
    title: "Adaptability",
    text: "He has navigated unexpected challenges with composure, from leadership changes during launch to managing the pandemic without workforce cuts. Diversification into education, catering, and hotel management further demonstrates his flexibility. Adaptability has become a hallmark of his leadership, enabling resilience and long-term competitiveness.",
    color: "green",
  },
  {
    title: "Sustainability",
    text: "He has embedded environmental stewardship through composting, plastic elimination, and green infrastructure upgrades. Social programmes and equitable workforce policies reinforce a holistic ESG agenda. Ongoing certification work demonstrates a commitment to continuous improvement, accountability, and sustainable value creation.",
    color: "green",
  },
];

const DEFAULT_SUSTAINABILITY_PRESIDENT_MESSAGE = `It gives me great pleasure to congratulate Free The Sea on receiving the Green Initiative Award at THE ACES AWARDS 2025.

Your commitment to tackling ocean plastic at its source reflects true leadership in addressing one of humanity’s most pressing environmental challenges. By building a community-integrated model that empowers households, engages thousands of volunteers, and transforms waste into new resources, you have created a blueprint that others across the region can replicate.

Notably, your use of blockchain-powered traceability, pilot projects for non-recyclables, and partnerships with global stakeholders demonstrate innovation with integrity. This award not only honors your achievements to date but also affirms the promise of your bold five-year vision.

I look forward to celebrating your achievement in November.`;

const DEFAULT_SUSTAINABILITY_PAGE_FOUR_HIGHLIGHTS = [
  {
    title: "Circular Economy",
    text: "Recycled 81% of collected plastic into feedstock and upcycled products.",
  },
  {
    title: "Community Engagement",
    text: "Connected 228 households, engaged 3,449 volunteers, and provided over 5,000 social benefits.",
  },
  {
    title: "Innovative Traceability",
    text: "Introduced blockchain-powered tracking and Ocean Bound Plastic certifications for transparency.",
  },
  {
    title: "Scalable Vision",
    text: "Targets 1 million kg plastic prevention and 200 hubs in five years.",
  },
];

const DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TITLE = "METHODOLOGY";
const DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TEXT =
  "The ACES Sustainability Evaluation Methodology constitutes a comprehensive and high-level assessment of an organisation’s performance across four key dimensions: environmental stewardship, workplace practices, community engagement, and corporate governance. This evaluation is grounded in publicly available disclosures, such as sustainability reports, and is further substantiated through ACES audit interviews to provide context and ensure validation.";
const DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TITLE =
  "GREEN INITIATIVE AWARD";
const DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TEXT =
  "The evaluation of the Green Initiative Award is based on six core pillars: water, waste, energy, emissions, material, and biodiversity. The relevance and weighting of each pillar are calibrated to the organisation’s industry and operational context, ensuring sector-appropriate assessment. Each area is evaluated through disclosed metrics, performance against targets, and the effectiveness of implemented initiatives and impact management.";
const DEFAULT_SUSTAINABILITY_PAGE_FIVE_METRICS = [
  {
    title: "METRICS",
    text: "The quality of environmental data disclosed is examined, including the extent to which the organization reports on material indicators such as resource consumption, emissions, energy use, and waste. This aspect assesses the transparency, consistency, and completeness of disclosures.",
  },
  {
    title: "TARGETS AND PERFORMANCES",
    text: "The presence of time-bound, measurable environmental targets is assessed, along with evidence of progress towards achieving them. Consideration is also given to whether these targets are aligned with relevant industry standards or global frameworks, and supported by a clear strategy.",
  },
  {
    title: "INITIATIVES AND IMPACT MANAGEMENT",
    text: "The integration of environmental initiatives into the organisation’s core operations is evaluated, including how effectively the organisation manages its environmental impacts. This includes the longevity of programmes and how the organisation works with stakeholders to deliver tangible, long-term outcomes.",
  },
];
const DEFAULT_SUSTAINABILITY_PAGE_SIX_PARAMS: EvaluationParam[] = [
  {
    title: "Water",
    text: "Evaluate water stewardship through consumption baselines, efficiency programs, and measurable conservation outcomes.",
    color: "green",
  },
  {
    title: "Waste",
    text: "Assess waste prevention, segregation, recycling, and circularity initiatives with evidence of sustained impact.",
    color: "green",
  },
  {
    title: "Energy",
    text: "Review energy efficiency actions, renewable adoption, and progress against defined energy performance targets.",
    color: "green",
  },
  {
    title: "Emissions",
    text: "Measure emissions management, reduction pathways, and transparency of greenhouse-gas reporting.",
    color: "gold",
  },
  {
    title: "Material",
    text: "Examine responsible sourcing and material-use optimization across the value chain and operations.",
    color: "green",
  },
  {
    title: "Biodiversity",
    text: "Consider ecosystem protection actions, biodiversity risk controls, and restoration or stewardship commitments.",
    color: "green",
  },
];

const buildSustainabilityPageSixParams = (
  pageSixParams?: EvaluationParam[],
  pageSevenParams?: EvaluationParam[],
): EvaluationParam[] => {
  const merged = [...(pageSixParams || []), ...(pageSevenParams || [])]
    .map((param) => ({
      title: param?.title || "",
      text: param?.text || "",
      color: (param?.color || "green") as EvaluationParam["color"],
    }))
    .filter((param) => param.title.trim() || param.text.trim());

  // Don't force 6 parameters - use actual count from backend
  // Backend sends correct number based on category (4-6 parameters)
  if (merged.length > 0) {
    return merged;
  }

  // Only use fallbacks if no parameters at all
  return DEFAULT_SUSTAINABILITY_PAGE_SIX_PARAMS.slice(0, 6);
};

/**
 * Calculate total page count for Sustainability template
 * @param pageSixParams - Core parameters from page 6
 * @param pageSevenParams - Core parameters from page 7
 * @returns Total number of pages in the sustainability report
 */
const calculateSustainabilityPageCount = (
  pageSixParams?: EvaluationParam[],
  pageSevenParams?: EvaluationParam[],
): number => {
  const allParams = buildSustainabilityPageSixParams(
    pageSixParams,
    pageSevenParams,
  );
  const total = allParams.length;

  // Calculate parameter pages based on pagination logic
  let parameterPageCount = 1;
  if (total <= 6) {
    parameterPageCount = 1;
  } else if (total === 8) {
    parameterPageCount = 2;
  } else {
    parameterPageCount = Math.ceil(total / 5);
  }

  // Total pages = 5 fixed pages + parameter pages + 9 remaining pages + 1 contact page
  return 5 + parameterPageCount + 9 + 1;
};

const DEFAULT_SUSTAINABILITY_OFFICIAL_STATEMENT = `The ACES Council is proud to recognise Free The Sea as the winner of THE ACES AWARDS 2025 in the Green Initiative Award category for its outstanding contributions to sustainability and ocean conservation.

In a world where plastic pollution remains one of the greatest threats to marine ecosystems, your organisation has demonstrated that solutions rooted in community empowerment, innovation, and accountability can achieve measurable results.

You’ve showcased how environmental stewardship can uplift livelihoods and foster long-term behavioural change and stands as an inspiring example of collective action driving meaningful global impact.`;

const DEFAULT_SUSTAINABILITY_PAST_RECIPIENTS = [
  {
    year: "2024",
    entries: [
      "Development Bank of the Philippines Cypark Resources Berhad Gensler",
      "Pos Malaysia Berhad",
      "PT Acer Indonesia",
      "San Miguel Global Power",
    ],
  },
  {
    year: "2023",
    entries: [
      "A.J Plast Public Company Limited",
      "Kossan Rubber Industries Bhd Newport World Resorts",
    ],
  },
  {
    year: "2022",
    entries: [
      "Alam Flora Environmental Solutions Sdn Bhd",
      "DRB-HICOM Berhad PT Lion Super Indo",
      "Suria Capital Holdings Berhad",
    ],
  },
];

const TEMPLATE_TYPE_DEFAULTS: Record<string, Partial<PdfData>> = {
  LEADERSHIP: {
    officialStatementBody: DEFAULT_OFFICIAL_STATEMENT,
    presidentMessage: DEFAULT_PRESIDENT_MESSAGE,
    pageFourHighlights: DEFAULT_PAGE_FOUR_HIGHLIGHTS,
    pageFourFeatureTitle: DEFAULT_PAGE_FOUR_FEATURE_TITLE,
    pageFourFeatureText: DEFAULT_PAGE_FOUR_FEATURE_TEXT,
    pageFiveExecutiveSummary: DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY,
    pageSixParams: DEFAULT_PAGE_SIX_PARAMS,
    pageSevenParams: DEFAULT_PAGE_SEVEN_PARAMS,
  },
  // enterprise template
  ENTERPRISE: {
    officialStatementBody: DEFAULT_OFFICIAL_STATEMENT_ENTERPRISE,
    presidentMessage: DEFAULT_PRESIDENT_MESSAGE_ENTERPRISE,
    pageFourHighlights: DEFAULT_PAGE_FOUR_HIGHLIGHTS_ENTERPRISE,
    pageFourFeatureTitle: DEFAULT_PAGE_FOUR_FEATURE_TITLE_ENTERPRISE,
    pageFourFeatureText: DEFAULT_PAGE_FOUR_FEATURE_TEXT_ENTERPRISE,
    pageFiveExecutiveSummary: DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY_ENTERPRISE,
    pageSixParams: DEFAULT_PAGE_SIX_PARAMS_ENTERPRISE,
    pageSevenParams: DEFAULT_PAGE_SEVEN_PARAMS_ENTERPRISE,
  },
  SUSTAINABILITY: {
    officialStatementBody: DEFAULT_SUSTAINABILITY_OFFICIAL_STATEMENT,
    presidentMessage: DEFAULT_SUSTAINABILITY_PRESIDENT_MESSAGE,
    sustainabilityOfficialStatement: DEFAULT_SUSTAINABILITY_OFFICIAL_STATEMENT,
    pageFourHighlights: DEFAULT_SUSTAINABILITY_PAGE_FOUR_HIGHLIGHTS,
    pageFiveMethodologyTitle:
      DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TITLE,
    pageFiveMethodologyText: DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TEXT,
    pageFiveCriteriaTitle: DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TITLE,
    pageFiveCriteriaText: DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TEXT,
    pageFiveMetrics: DEFAULT_SUSTAINABILITY_PAGE_FIVE_METRICS,
    pageSixParams: DEFAULT_SUSTAINABILITY_PAGE_SIX_PARAMS,
    pageSevenParams: [],
  },
  NON_WINNER: {
    pageTwoTitle: DEFAULT_NON_WINNER_PAGE_TWO_TITLE,
    evaluationCategoryApplied: DEFAULT_NON_WINNER_CATEGORY_APPLIED,
    evaluationSummaryIntroHeading:
      DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_HEADING,
    evaluationSummaryIntroText:
      DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_TEXT,
    evaluationSummaryListHeading: DEFAULT_NON_WINNER_EVALUATION_LIST_HEADING,
    evaluationSummaryListItems: DEFAULT_NON_WINNER_EVALUATION_LIST_ITEMS,
    evaluationSummaryMidHeading: DEFAULT_NON_WINNER_EVALUATION_MID_HEADING,
    evaluationSummaryMidText: DEFAULT_NON_WINNER_EVALUATION_MID_TEXT,
    evaluationSummaryFinalHeading: DEFAULT_NON_WINNER_EVALUATION_FINAL_HEADING,
    evaluationSummaryFinalText: DEFAULT_NON_WINNER_EVALUATION_FINAL_TEXT,
  },
};

const cloneTemplateValue = <T,>(value: T | undefined): T | undefined => {
  if (value === undefined) {
    return undefined;
  }
  return JSON.parse(JSON.stringify(value)) as T;
};

const getTemplateDefaults = (
  templateType?: PdfData["templateType"],
): Partial<PdfData> => {
  const defaults = TEMPLATE_TYPE_DEFAULTS[templateType || "LEADERSHIP"];

  if (!defaults) {
    return {};
  }

  return {
    ...defaults,
    pastRecipients: cloneTemplateValue(defaults.pastRecipients),
    pageFourHighlights: cloneTemplateValue(defaults.pageFourHighlights),
    pageFiveMetrics: cloneTemplateValue(defaults.pageFiveMetrics),
    sustainabilityPastRecipients: cloneTemplateValue(
      defaults.sustainabilityPastRecipients,
    ),
    pageSixParams: cloneTemplateValue(defaults.pageSixParams),
    pageSevenParams: cloneTemplateValue(defaults.pageSevenParams),
  };
};

const PDF_SAVE_KEYS: Array<keyof PdfData> = [
  // Basic winner information (excluding awardTitle/category - should only be changed in AddWinner)
  "name",
  "title",
  "company",
  "year",
  "categoryShort",
  "templateType",
  "currentDate", // NON_WINNER report date
  "officialStatementBody",
  "presidentMessage",
  "pastRecipients",
  "pageFourHighlights",
  "pageFourFeatureTitle",
  "pageFourFeatureText",
  "pageFiveExecutiveSummary",
  "pageFiveExecutiveSummaryTitle",
  "pageFiveMethodologyTitle",
  "pageFiveMethodologyText",
  "pageFiveCriteriaTitle",
  "pageFiveCriteriaText",
  "pageFiveMetrics",
  "pageSixParams",
  "pageSevenParams",
  "sustainabilityOfficialStatement",
  "sustainabilityPastRecipients",
  "pageTwoTitle",
  "pageTwoSections",
  "pageTwoEvaluationOverviewTitle",
  "pageTwoEvaluationOverviewText",
  "evaluationCategoryApplied",
  "categoryApplied",
  "evaluationSummaryIntroHeading",
  "evaluationSummaryIntroText",
  "evaluationSummaryListHeading",
  "evaluationSummaryListItems",
  "evaluationSummaryMidHeading",
  "evaluationSummaryMidText",
  "evaluationSummaryFinalHeading",
  "evaluationSummaryFinalText",
  "enterpriseMetrics",
  "corporateImpact",
  "teamAchievements",
  "sustainabilityMetrics",
  "environmentalImpact",
  "greenInitiatives",
  "participationSummary",
  "recognitionLevel",
  "feedbackSummary",
  "logoGrayBackground",
];

const stripUndefinedDeep = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value
      .map((item) => stripUndefinedDeep(item))
      .filter((item) => item !== undefined);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .map(([key, nested]) => [key, stripUndefinedDeep(nested)])
        .filter(([, nested]) => nested !== undefined),
    );
  }

  return value;
};

const buildPdfSavePayload = (pdfData: PdfData): Partial<PdfData> => {
  const normalizedPdfData =
    pdfData.templateType === "SUSTAINABILITY"
      ? {
          ...pdfData,
          pageSixParams: buildSustainabilityPageSixParams(
            pdfData.pageSixParams,
            pdfData.pageSevenParams,
          ),
          pageSevenParams: [],
        }
      : pdfData;

  const payload = PDF_SAVE_KEYS.reduce<Partial<PdfData>>((acc, key) => {
    const value = normalizedPdfData[key];
    if (value !== undefined) {
      // Convert evaluationCategoryApplied back to enum format for saving
      if (key === "evaluationCategoryApplied" && typeof value === "string") {
        (acc as Record<string, unknown>)[String(key)] = toEnumFormat(value);
      } else {
        (acc as Record<string, unknown>)[String(key)] = value;
      }
    }
    return acc;
  }, {});

  return stripUndefinedDeep(payload) as Partial<PdfData>;
};

const pickFirstNonEmpty = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
    }
  }
  return "";
};

const resolvePage17User = (
  profileData: unknown,
): NonNullable<PdfData["user"]> => {
  const source =
    profileData && typeof profileData === "object"
      ? (profileData as Record<string, unknown>).user ||
        (profileData as Record<string, unknown>).data ||
        (profileData as Record<string, unknown>).profile ||
        profileData
      : {};

  const user = (source && typeof source === "object" ? source : {}) as Record<
    string,
    unknown
  >;

  const firstName = pickFirstNonEmpty(user.firstName, user.first_name);
  const lastName = pickFirstNonEmpty(user.lastName, user.last_name);
  const fullName = `${firstName} ${lastName}`.trim();

  return {
    name:
      pickFirstNonEmpty(
        user.name,
        user.fullName,
        user.full_name,
        user.displayName,
        user.username,
        fullName,
      ) || "N/A",
    email: pickFirstNonEmpty(user.email, user.mail) || "N/A",
    phone:
      pickFirstNonEmpty(
        user.phone,
        user.phoneNumber,
        user.phone_number,
        user.mobile,
        user.mobileNumber,
        user.mobile_number,
        user.contactNumber,
        user.contactNo,
        user.whatsapp,
      ) || "N/A",
    profilePicture:
      pickFirstNonEmpty(
        user.profilePicture,
        user.profile_picture,
        user.avatar,
        user.avatarUrl,
        user.image,
        user.imageUrl,
        user.photo,
        user.photoUrl,
      ) || "/default-avatar.jpg",
  };
};

interface EditingInterfaceProps {
  data: PdfData;
  setData: Dispatch<SetStateAction<PdfData>>;
  handleInputChange: (
    field: keyof PdfData,
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleFileUpload: (field: keyof PdfData) => (file: File) => void;
  handleFileRemove: (field: keyof PdfData) => () => void;
  onRefine: (field: string, currentContent: string) => void;
  profileImageReadyForBackground?: boolean;
  profileImageHasTransparency?: boolean;
  profileImageManualBackgroundEnabled?: boolean;
  profileImageBackgroundColor?: string;
  profileImageProcessing?: boolean;
  onProfileImageBackgroundChange?: (color: string) => void;
  onToggleProfileManualBackground?: (enabled: boolean) => void;
  validationErrors?: Record<string, string>;
  personImageFileUploadRef?: React.RefObject<FileUploadRef | null>;
  logoGrayBackground?: boolean;
  setLogoGrayBackground?: (value: boolean) => void;
}

type PastRecipientGroup = { year: string; entries: string[] };
type PastRecipientsFieldKey = "pastRecipients" | "sustainabilityPastRecipients";

const parsePastRecipientsPayload = (response: any): any[] => {
  let data: any[] = [];
  if (Array.isArray(response)) data = response;
  else if (Array.isArray(response?.data)) data = response.data;
  else if (Array.isArray(response?.recipients)) data = response.recipients;

  // Apply normalization to handle inconsistent data structures
  return data.map(normalizeRecipientData);
};

// Company name normalization for deduplication
const normalizeCompanyName = (company: string): string => {
  if (!company) return "";

  return (
    company
      .toLowerCase()
      .trim()
      // Remove common variations and suffixes
      .replace(/\s*,\s*taiwan\s*$/i, "")
      .replace(/\s*taiwan\s*$/i, "")
      .replace(/\s*,?\s*inc\.?\s*\)?\s*$/i, "")
      .replace(/\s*,?\s*ltd\.?\s*$/i, "")
      .replace(/\s*,?\s*limited\s*$/i, "")
      .replace(/\s*,?\s*corporation\s*$/i, "")
      .replace(/\s*,?\s*corp\.?\s*$/i, "")
      .replace(/\s*\(\s*$/, "") // Remove trailing open parenthesis
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim()
  );
};

const getRecipientLabel = (recipient: any): string => {
  const name = (recipient?.name || "").toString().trim();
  const company = (recipient?.company || "").toString().trim();
  const title = (recipient?.title || recipient?.awardName || "")
    .toString()
    .trim();

  // Normalize company name for consistency
  const normalizedCompany = normalizeCompanyName(company);

  // Use normalized company name in labels, but capitalize for display
  const displayCompany = normalizedCompany
    ? // Capitalize first letter of each word for display
      normalizedCompany.replace(/\b\w/g, (l) => l.toUpperCase())
    : company;

  // If name and company are the same (company category), just show company name
  if (name && company && normalizeCompanyName(name) === normalizedCompany) {
    return displayCompany;
  }

  // For company categories (when name equals company or no name but has company)
  if (!name && company) {
    return displayCompany;
  }

  // For individual categories
  if (name && company && title) {
    return `${name}, ${title}, ${displayCompany}`;
  }
  if (name && company) {
    return `${name}, ${displayCompany}`;
  }
  if (name && title) {
    return `${name}, ${title}`;
  }
  if (name) {
    return name;
  }
  if (company && title) {
    return `${displayCompany}, ${title}`;
  }
  if (company) {
    return displayCompany;
  }
  if (title) {
    return title;
  }

  return "";
};

// Helper function to generate consistent labels based on category requirements
const generateRecipientLabel = (
  recipientData: any,
  awardTitle: string,
): string => {
  const requirements = getCategoryRequirements(awardTitle);
  const name = (recipientData?.name || "").toString().trim();
  const company = (recipientData?.company || "").toString().trim();
  const title = (recipientData?.title || "").toString().trim();

  // Normalize company name for consistency
  const normalizedCompany = normalizeCompanyName(company);
  const displayCompany = normalizedCompany
    ? normalizedCompany.replace(/\b\w/g, (l) => l.toUpperCase())
    : company;

  if (
    requirements?.type === "COMPANY" ||
    requirements?.type === "ORGANIZATION"
  ) {
    // For company categories: just show company name
    return displayCompany || name;
  } else {
    // For individual categories: show name, title, company
    if (name && company && title) {
      return `${name}, ${title}, ${displayCompany}`;
    }
    if (name && company) {
      return `${name}, ${displayCompany}`;
    }
    if (name && title) {
      return `${name}, ${title}`;
    }
    if (name) {
      return name;
    }
    if (company) {
      return displayCompany;
    }
    return "";
  }
};

const normalizeGroups = (
  groups?: PastRecipientGroup[],
): PastRecipientGroup[] => {
  if (!Array.isArray(groups) || groups.length === 0) return [];

  // Support multiple year groups, limit each to 4 entries
  return groups
    .map((group) => ({
      year: group.year,
      entries: (group.entries || []).filter(Boolean).slice(0, 4),
    }))
    .filter((group) => group.year && group.entries.length > 0);
};

type SearchableOption = { label: string; value: string };

const SearchableDropdown = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
  searchPlaceholder = "Search...",
  noResultsText = "No options found",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  placeholder?: string;
  className?: string;
  searchPlaceholder?: string;
  noResultsText?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = options.filter((opt) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      opt.label.toLowerCase().includes(q) ||
      String(opt.value).toLowerCase().includes(q)
    );
  });

  return (
    <div className={className}>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full px-4 py-2 text-left border border-slate-200 rounded-lg bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors"
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-sm ${value ? "text-slate-900" : "text-slate-400"}`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <i
              className={`fa-solid fa-chevron-down text-xs text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
            ></i>
          </div>
        </button>

        {isOpen && (
          <div className="w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg">
            <div className="p-2 border-b border-slate-100">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="max-h-56 overflow-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => (
                  <button
                    key={`${option.value}-${index}`}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-50 transition-colors ${
                      value === option.value
                        ? "bg-teal-50 text-teal-700 font-medium"
                        : "text-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option.label}</span>
                      {value === option.value && (
                        <i className="fa-solid fa-check text-xs text-teal-600"></i>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-slate-500">
                  {noResultsText}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const PastRecipientsDropdownEditor = ({
  data,
  setData,
  field,
  title = "Past Recipients",
}: {
  data: PdfData;
  setData: Dispatch<SetStateAction<PdfData>>;
  field: PastRecipientsFieldKey;
  title?: string;
}) => {
  // Convert human-readable award title back to enum format for API
  const convertToEnumFormat = (title: string): string => {
    if (!title) return "";

    // Replace special cases back to their enum equivalents
    const specialCases: Record<string, string> = {
      "Asia's": "ASIAS",
      SMEs: "SMES",
      NGOs: "NGOS",
      NPOs: "NPOS",
      ACES: "ACES",
    };

    let result = title;
    Object.entries(specialCases).forEach(([readable, enumVal]) => {
      result = result.replace(new RegExp(readable, "gi"), enumVal);
    });

    // Convert to uppercase and replace spaces, slashes, and hyphens with underscores
    return result
      .trim()
      .toUpperCase()
      .replace(/[\s\/\-]+/g, "_") // Replace spaces, forward slashes, and hyphens with underscores
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
  };

  const awardCategory = convertToEnumFormat(data.awardTitle || "").trim();
  const activeGroups = normalizeGroups(
    data[field] as PastRecipientGroup[] | undefined,
  );

  // Debug logging

  // Flatten all entries from all years for display
  const allSelectedEntries = activeGroups.flatMap((group) =>
    group.entries.map((entry) => ({ entry, year: group.year })),
  );
  const selectedEntries = allSelectedEntries.map((item) => item.entry);

  const dispatch = useDispatch();

  // Get past recipients data from Redux store
  const allRecipients = useSelector((state: any) =>
    selectPastRecipientsByCategory(state, awardCategory),
  );
  const loading = useSelector((state: any) =>
    selectPastRecipientsLoading(state, awardCategory),
  );
  const error = useSelector((state: any) =>
    selectPastRecipientsError(state, awardCategory),
  );
  const lastUpdated = useSelector(selectPastRecipientsLastUpdated);

  const [selectedYear, setSelectedYear] = useState<string>("");
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [showQuickAddForm, setShowQuickAddForm] = useState(false);
  const [editingRecipientId, setEditingRecipientId] = useState<string | null>(
    null,
  );
  const [editingOriginalLabel, setEditingOriginalLabel] = useState<string>(""); // Store original label for updates
  const [quickAddFormData, setQuickAddFormData] = useState({
    name: "",
    company: "",
    title: "",
    year: "",
    description: "",
  });
  const [quickAddLoading, setQuickAddLoading] = useState(false);
  const [quickAddError, setQuickAddError] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const handleTrimToLimit = () => {
    if (selectedEntries.length <= 6) {
      toast.info("Already at or below the 6 recipient limit");
      return;
    }

    let totalEntries = 0;
    const trimmedGroups = activeGroups
      .map((group) => {
        const remainingSlots = 6 - totalEntries;
        if (remainingSlots <= 0) {
          return { ...group, entries: [] };
        }
        const trimmedEntries = group.entries.slice(0, remainingSlots);
        totalEntries += trimmedEntries.length;
        return { ...group, entries: trimmedEntries };
      })
      .filter((group) => group.entries.length > 0);

    setData(
      (prev) =>
        ({
          ...prev,
          [field]: trimmedGroups,
        }) as PdfData,
    );

    toast.success(
      `Trimmed to 6 recipients (removed ${selectedEntries.length - 6})`,
    );
  };

  const updateFieldValue = (
    newEntry: { entry: string; year: string },
    action: "add" | "remove",
  ) => {
    let updatedGroups = [...activeGroups];

    if (action === "add") {
      // Check total count across all years before adding
      const totalCount = updatedGroups.reduce(
        (sum, group) => sum + group.entries.length,
        0,
      );

      if (totalCount >= 6) {
        toast.error("Maximum 6 past recipients allowed");
        return;
      }

      // Find or create group for this year
      const yearGroupIndex = updatedGroups.findIndex(
        (g) => g.year === newEntry.year,
      );

      if (yearGroupIndex >= 0) {
        // Add to existing year group
        const existingGroup = updatedGroups[yearGroupIndex];
        if (!existingGroup.entries.includes(newEntry.entry)) {
          updatedGroups[yearGroupIndex] = {
            ...existingGroup,
            entries: [...existingGroup.entries, newEntry.entry],
          };
        } else {
          // Entry already exists, don't add duplicate
        }
      } else {
        // Create new year group
        const newGroup = {
          year: newEntry.year,
          entries: [newEntry.entry],
        };
        updatedGroups.push(newGroup);
      }
    } else {
      // Remove entry
      updatedGroups = updatedGroups
        .map((group) => ({
          ...group,
          entries: group.entries.filter((e) => e !== newEntry.entry),
        }))
        .filter((group) => group.entries.length > 0);
    }

    // Sort groups by year descending
    updatedGroups.sort((a, b) => parseInt(b.year) - parseInt(a.year));

    // Enforce 6 recipient limit by trimming excess entries
    let totalEntries = 0;
    updatedGroups = updatedGroups
      .map((group) => {
        const remainingSlots = 6 - totalEntries;
        if (remainingSlots <= 0) {
          return { ...group, entries: [] };
        }
        const trimmedEntries = group.entries.slice(0, remainingSlots);
        totalEntries += trimmedEntries.length;
        return { ...group, entries: trimmedEntries };
      })
      .filter((group) => group.entries.length > 0);

    setData(
      (prev) =>
        ({
          ...prev,
          [field]: updatedGroups,
        }) as PdfData,
    );
  };

  // Load available years when category changes
  useEffect(() => {
    if (!awardCategory) {
      setAvailableYears([]);
      return;
    }

    // Load recipients from Redux store
    dispatch(loadPastRecipientsByCategory({ category: awardCategory }));
  }, [awardCategory, dispatch]);

  // Update available years when recipients data changes
  useEffect(() => {
    if (allRecipients && allRecipients.length > 0) {
      // Extract unique years and sort descending
      const years = Array.from(
        new Set(allRecipients.map((r: any) => String(r.year || ""))),
      )
        .filter(Boolean)
        .sort((a, b) => parseInt(b) - parseInt(a));

      setAvailableYears(years);
    } else {
      setAvailableYears([]);
    }
  }, [allRecipients]);

  // Watch for Redux data updates and sync selected recipients
  useEffect(() => {
    if (lastUpdated && allRecipients.length > 0) {
      // Check if any selected recipients need to be updated with new data
      let hasChanges = false;
      let newGroups: PastRecipientGroup[] = [];

      // Process each existing group
      activeGroups.forEach((group) => {
        const updatedEntries: string[] = [];

        group.entries.forEach((entry) => {
          // Find a recipient that could generate this label AND matches the group's year
          const matchingRecipient = allRecipients.find((r) => {
            // First check if the year matches the group year
            if (String(r.year || "") !== group.year) {
              return false;
            }

            const currentLabel = getRecipientLabel(r);
            // Try exact match first
            if (currentLabel === entry) {
              return true;
            }

            // Try fuzzy matching for cases where labels might have slight differences
            const normalizeLabel = (label: string) =>
              label.trim().toLowerCase().replace(/\s+/g, " ");
            return normalizeLabel(currentLabel) === normalizeLabel(entry);
          });

          if (matchingRecipient) {
            const newLabel = getRecipientLabel(matchingRecipient);
            const newYear = String(matchingRecipient.year || "");

            // Since we already filtered by year, this should always match
            if (newYear === group.year) {
              // Check if label changed
              if (newLabel !== entry) {
                updatedEntries.push(newLabel);
                hasChanges = true;
              } else {
                updatedEntries.push(entry);
              }
            } else {
              // This shouldn't happen with our new filtering, but keep as fallback
              updatedEntries.push(entry);
            }
          } else {
            // No matching recipient found for this year, keep the original entry
            updatedEntries.push(entry);
          }
        });

        // Add the group with updated entries
        if (updatedEntries.length > 0) {
          newGroups.push({ ...group, entries: updatedEntries });
        }
      });

      // Sort groups by year (descending)
      newGroups.sort((a, b) => parseInt(b.year) - parseInt(a.year));

      if (hasChanges) {
        setData(
          (prev) =>
            ({
              ...prev,
              [field]: newGroups,
            }) as PdfData,
        );
      } else {
        // No changes needed from Redux sync
      }
    }
  }, [lastUpdated, allRecipients, activeGroups, field, setData]);

  // Reload recipients when page gains focus (handles edits from other pages)
  useEffect(() => {
    const handleFocus = () => {
      if (awardCategory) {
        dispatch(
          loadPastRecipientsByCategory({
            category: awardCategory,
            forceRefresh: true,
          }),
        );
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && awardCategory) {
        dispatch(
          loadPastRecipientsByCategory({
            category: awardCategory,
            forceRefresh: true,
          }),
        );
      }
    };

    // Add event listeners for focus and visibility change
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [awardCategory, dispatch]);

  // Reload function that can be called from other handlers
  const reloadRecipients = async () => {
    if (!awardCategory) {
      setAvailableYears([]);
      return;
    }

    // Force refresh from Redux store
    dispatch(
      loadPastRecipientsByCategory({
        category: awardCategory,
        forceRefresh: true,
      }),
    );
  };

  // Filter recipients by selected year and apply deduplication
  const availableRecipients = allRecipients
    .filter((recipient) => {
      // Filter by selected year if one is chosen
      if (selectedYear && String(recipient.year) !== selectedYear) {
        return false;
      }
      return true;
    })
    // Apply deduplication BEFORE checking selections
    .reduce((acc, recipient) => {
      const normalizedCompany = normalizeCompanyName(recipient.company || "");
      const normalizedName = (recipient.name || "").toLowerCase().trim();
      const year = recipient.year;

      // Create a unique key for this year
      const key = `${normalizedCompany || normalizedName}|${year}`;

      // Check if we already have this company/name for this year
      const existing = acc.find((r) => {
        const existingNormalizedCompany = normalizeCompanyName(r.company || "");
        const existingNormalizedName = (r.name || "").toLowerCase().trim();
        const existingKey = `${existingNormalizedCompany || existingNormalizedName}|${r.year}`;
        return existingKey === key;
      });

      if (!existing) {
        acc.push(recipient);
      } else {
        // Keep the one with more complete data
        const existingScore =
          (existing.name ? 1 : 0) +
          (existing.company ? 1 : 0) +
          (existing.title ? 1 : 0);
        const currentScore =
          (recipient.name ? 1 : 0) +
          (recipient.company ? 1 : 0) +
          (recipient.title ? 1 : 0);

        if (currentScore > existingScore) {
          const index = acc.indexOf(existing);
          acc[index] = recipient;
        }
      }

      return acc;
    }, [] as any[])
    .filter((recipient) => {
      const label = recipient.label || getRecipientLabel(recipient);

      // Check if this exact recipient (label + year) is already selected
      const isAlreadySelected = allSelectedEntries.some((selectedItem) => {
        // Check if the same label AND year combination is already selected
        return (
          selectedItem.entry === label &&
          selectedItem.year === String(recipient.year)
        );
      });

      return label && !isAlreadySelected;
    })
    .map((recipient) => ({
      label: recipient.label || getRecipientLabel(recipient),
      year: String(recipient.year || ""),
    }));

  const handleAddRecipient = (recipientLabel: string, year: string) => {
    // Check if we already have 6 total recipients across all years
    if (selectedEntries.length >= 6) {
      return;
    }

    // Check if this exact recipient (label + year) is already selected
    const isAlreadySelected = allSelectedEntries.some(
      (item) => item.entry === recipientLabel && item.year === year,
    );

    if (isAlreadySelected) {
      return;
    }

    updateFieldValue({ entry: recipientLabel, year }, "add");
  };

  const handleRemoveRecipient = (recipientLabel: string) => {
    // Find which year this recipient belongs to
    const item = allSelectedEntries.find(
      (item) => item.entry === recipientLabel,
    );
    if (item) {
      updateFieldValue({ entry: recipientLabel, year: item.year }, "remove");
    }
  };

  const updateSelectedRecipientLabel = (
    originalLabel: string,
    newLabel: string,
    newYear?: string,
  ) => {
    let foundMatch = false;
    let updatedGroups = [...activeGroups];

    // First, find and remove the original entry
    updatedGroups = updatedGroups
      .map((group) => {
        const updatedEntries = group.entries.filter((entry) => {
          // Try exact match first
          if (entry === originalLabel) {
            foundMatch = true;
            return false; // Remove this entry
          }

          // Try fuzzy matching for cases where labels might have slight differences
          const normalizeLabel = (label: string) =>
            label.trim().toLowerCase().replace(/\s+/g, " ");
          if (normalizeLabel(entry) === normalizeLabel(originalLabel)) {
            foundMatch = true;
            return false; // Remove this entry
          }

          return true; // Keep this entry
        });

        return { ...group, entries: updatedEntries };
      })
      .filter((group) => group.entries.length > 0); // Remove empty groups

    if (!foundMatch) {
      // Try to find a partial match and suggest alternatives
      const availableEntries = activeGroups.flatMap((g) => g.entries);
      const partialMatches = availableEntries.filter(
        (entry) =>
          entry.toLowerCase().includes(originalLabel.toLowerCase()) ||
          originalLabel.toLowerCase().includes(entry.toLowerCase()),
      );

      if (partialMatches.length > 0) {
        // Use the first partial match as a fallback
        const fallbackMatch = partialMatches[0];
        updatedGroups = updatedGroups
          .map((group) => {
            const updatedEntries = group.entries.filter((entry) => {
              if (entry === fallbackMatch) {
                foundMatch = true;
                return false; // Remove this entry
              }
              return true;
            });
            return { ...group, entries: updatedEntries };
          })
          .filter((group) => group.entries.length > 0);
      }
    }

    if (foundMatch) {
      // Now add the new entry to the appropriate year group
      const targetYear = newYear || new Date().getFullYear().toString();
      let targetGroup = updatedGroups.find((g) => g.year === targetYear);

      if (!targetGroup) {
        // Create new year group
        targetGroup = { year: targetYear, entries: [] };
        updatedGroups.push(targetGroup);
      }

      // Add the new entry
      targetGroup.entries.push(newLabel);

      // Sort groups by year (descending)
      updatedGroups.sort((a, b) => parseInt(b.year) - parseInt(a.year));
    }

    // Update the data
    setData(
      (prev) =>
        ({
          ...prev,
          [field]: updatedGroups,
        }) as PdfData,
    );
  };

  const handleQuickAdd = () => {
    setQuickAddFormData({
      name: "",
      company: "",
      title: "",
      year: selectedYear || "",
      description: "",
    });
    setQuickAddError("");
    setEditingRecipientId(null);
    setEditingOriginalLabel(""); // Clear the original label
    setShowQuickAddForm(true);
  };

  const handleEditRecipient = async (recipientLabel: string, year: string) => {
    // Parse the label to extract name, title, company
    // For company awards, the label might just be the company name
    let searchName = "";
    let searchCompany = "";

    if (recipientLabel.includes(",")) {
      // Format: "Name, Title, Company"
      const parts = recipientLabel.split(",").map((p) => p.trim());
      searchName = parts[0] || "";
      searchCompany = parts[2] || parts[1] || ""; // Company is 3rd part, or 2nd if no title
    } else if (recipientLabel.includes(" - ")) {
      // Format: "Name - Company"
      const parts = recipientLabel.split(" - ").map((p) => p.trim());
      searchName = parts[0] || "";
      searchCompany = parts[1] || "";
    } else {
      // For company awards, the label might just be the company name
      // Try both as name (individual) and as company (company award)
      searchName = recipientLabel;
      searchCompany = recipientLabel;
    }

    // First try to find the full recipient object in allRecipients
    let recipient = allRecipients.find((r) => {
      const yearMatch = String(r.year) === year;
      if (!yearMatch) return false;

      // Try matching as individual award (by name)
      const nameMatch =
        r.name?.trim().toLowerCase() === searchName.toLowerCase();
      const companyMatch =
        r.company?.trim().toLowerCase() === searchCompany.toLowerCase();

      // For individual awards: match by name and optionally company
      if (r.name && nameMatch) {
        return !searchCompany || companyMatch;
      }

      // For company awards: match by company name only
      if (!r.name && r.company && companyMatch) {
        return true;
      }

      return false;
    });

    // If not found in allRecipients, fetch from API
    if (!recipient) {
      try {
        const response = await pastRecipientsService.getPastRecipients({
          category: awardCategory,
          page: 1,
          limit: 100,
        });

        const rows = parsePastRecipientsPayload(response);
        recipient = rows.find((r: any) => {
          const yearMatch = String(r.year) === year;
          if (!yearMatch) return false;

          // Try matching as individual award (by name)
          const nameMatch =
            r.name?.trim().toLowerCase() === searchName.toLowerCase();
          const companyMatch =
            r.company?.trim().toLowerCase() === searchCompany.toLowerCase();

          // For individual awards: match by name and optionally company
          if (r.name && nameMatch) {
            return !searchCompany || companyMatch;
          }

          // For company awards: match by company name only
          if (!r.name && r.company && companyMatch) {
            return true;
          }

          return false;
        });
      } catch (err) {
        // Failed to fetch recipient
      }
    }

    if (recipient && recipient.id) {
      setEditingRecipientId(recipient.id);
      setEditingOriginalLabel(recipientLabel); // Store the original label
      setQuickAddFormData({
        name: recipient.name || "",
        company: recipient.company || "",
        title: recipient.title || "",
        year: String(recipient.year || ""),
        description: recipient.description || "",
      });
    } else {
      // Parse the label string as fallback
      const parts = recipientLabel.split(",").map((p) => p.trim());
      const name = parts[0] || "";
      const title = parts[1] || "";
      const company = parts[2] || "";

      setEditingRecipientId(null);
      setEditingOriginalLabel(recipientLabel); // Store the original label even for fallback
      setQuickAddFormData({
        name,
        title,
        company,
        year,
        description: "",
      });
    }

    setQuickAddError("");
    setShowQuickAddForm(true);
  };

  const handleQuickAddFormChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    // Year validation: only allow 4-digit numbers between 1900 and current year
    if (name === "year") {
      const currentYear = new Date().getFullYear();

      // Allow empty string for clearing
      if (value === "") {
        setQuickAddFormData((prev) => ({ ...prev, [name]: value }));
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
      setQuickAddFormData((prev) => ({ ...prev, [name]: value }));
      return;
    }

    setQuickAddFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuickAddSubmit = async () => {
    // Category-aware validation
    const requirements = getCategoryRequirements(data.awardTitle);
    const errors = [];

    // Check required fields based on category type (not template type)
    if (
      requirements?.type === "INDIVIDUAL" &&
      requirements?.requiredFields.includes("name") &&
      (!quickAddFormData.name || quickAddFormData.name.trim() === "")
    ) {
      errors.push(requirements.primaryLabel || "Person Name");
    }

    if (
      requirements?.requiredFields.includes("company") &&
      (!quickAddFormData.company || quickAddFormData.company.trim() === "")
    ) {
      errors.push(requirements.primaryLabel || "Company Name");
    }

    if (errors.length > 0) {
      setQuickAddError(`Please fill in: ${errors.join(", ")}`);
      return;
    }

    const year = parseInt(quickAddFormData.year);
    if (
      !quickAddFormData.year ||
      quickAddFormData.year.toString().length !== 4
    ) {
      setQuickAddError("Please enter a proper year (4 digits required)");
      return;
    }
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      setQuickAddError(`Please enter a valid year (1900-${currentYear})`);
      return;
    }

    setQuickAddLoading(true);
    setQuickAddError("");

    try {
      const requirements = getCategoryRequirements(data.awardTitle);
      const recipientData = {
        name:
          requirements?.type === "COMPANY" ||
          requirements?.type === "ORGANIZATION"
            ? quickAddFormData.company // For company categories, use company name as name
            : quickAddFormData.name, // For individual categories, use person name
        company: quickAddFormData.company,
        title: quickAddFormData.title,
        category: awardCategory,
        year: year,
        description: quickAddFormData.description,
      };

      // Store old form data for updating selected recipients later
      const oldFormData = editingRecipientId ? { ...quickAddFormData } : null;

      if (editingRecipientId) {
        // Use Redux action for update
        await dispatch(
          updatePastRecipientRedux({
            id: editingRecipientId,
            data: recipientData,
          }),
        ).unwrap();

        toast.success("Past recipient updated successfully");

        // For edits, update the selected recipients by finding and replacing the edited entry

        // Generate new label for the edited recipient using consistent function
        const newLabel = generateRecipientLabel(recipientData, data.awardTitle);

        // Update the selected recipients by replacing the old entry with the new label
        // Use the stored original label to find and replace the entry
        if (editingOriginalLabel) {
          updateSelectedRecipientLabel(
            editingOriginalLabel,
            newLabel,
            recipientData.year.toString(),
          );
        } else {
          // Warning: No original label stored for update
        }

        // Force refresh Redux data to ensure synchronization
        setTimeout(() => {
          dispatch(
            loadPastRecipientsByCategory({
              category: awardCategory,
              forceRefresh: true,
            }),
          );
        }, 500);
      } else {
        // Use Redux action for create
        await dispatch(createPastRecipientRedux(recipientData)).unwrap();

        toast.success("Past recipient added successfully");

        // Only auto-select for NEW recipients, not for edits
        // Generate label based on category type to avoid duplication using consistent function
        const newLabel = generateRecipientLabel(recipientData, data.awardTitle);

        handleAddRecipient(newLabel, recipientData.year.toString());
      }

      // Close form and reset
      setShowQuickAddForm(false);
      setEditingRecipientId(null);
      setEditingOriginalLabel(""); // Clear the original label
      setQuickAddFormData({
        name: "",
        company: "",
        title: "",
        year: "",
        description: "",
      });
    } catch (err: any) {
      setQuickAddError(
        err.response?.data?.message || "Failed to save recipient",
      );
    } finally {
      setQuickAddLoading(false);
    }
  };

  const handleQuickAddCancel = () => {
    setShowQuickAddForm(false);
    setEditingRecipientId(null);
    setEditingOriginalLabel(""); // Clear the original label
    setQuickAddFormData({
      name: "",
      company: "",
      title: "",
      year: "",
      description: "",
    });
    setQuickAddError("");
  };

  return (
    <div className="border-t border-slate-100 pt-4 mt-2">
      <h4 className="text-sm font-semibold text-slate-800 mb-3">{title}</h4>

      <div className="space-y-3">
        {!awardCategory && (
          <p className="text-xs text-slate-500">
            Set an award title first to load matching recipients.
          </p>
        )}

        {awardCategory && (
          <>
            {/* Debug Info */}
            {/* <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded mb-2">
              Debug: Category="{awardCategory}", Loading={loading ? 'true' : 'false'},
              Years={availableYears.length}, Recipients={allRecipients?.length || 0}
              {error && `, Error="${error}"`}
              <button
                type="button"
                onClick={() => {
                  dispatch(loadPastRecipientsByCategory({ category: awardCategory, forceRefresh: true }));
                }}
                className="ml-2 px-2 py-1 text-xs bg-teal-100 text-teal-700 rounded hover:bg-teal-200"
              >
                🔄 Refresh
              </button>
            </div>

            {/* Step 1: Year Selection Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Step 1: Select Year
              </label>
              {loading && availableYears.length === 0 ? (
                <div className="w-full px-4 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg bg-slate-50">
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                  Loading years...
                </div>
              ) : error ? (
                <div className="w-full px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg bg-red-50">
                  <i className="fa-solid fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              ) : availableYears.length === 0 ? (
                <div className="w-full px-4 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg bg-slate-50">
                  No years available for this category
                </div>
              ) : (
                <SearchableDropdown
                  value={selectedYear}
                  onChange={(year) => {
                    setSelectedYear(year);
                    // Don't clear selections when changing years - allow multi-year selection
                  }}
                  options={[
                    { label: "-- Select a year --", value: "" },
                    ...availableYears.map((year) => ({
                      label: year,
                      value: year,
                    })),
                  ]}
                  placeholder="-- Select a year --"
                  searchPlaceholder="Search year..."
                  noResultsText="No years found"
                />
              )}
            </div>

            {/* Step 2: Participant Selection Dropdown */}
            {selectedYear && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Step 2: Select Participants from {selectedYear}
                </label>
                {availableRecipients.length === 0 ? (
                  <div className="w-full px-4 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg bg-slate-50">
                    No recipients available for {selectedYear}
                  </div>
                ) : (
                  <SearchableDropdown
                    value=""
                    onChange={(recipientLabel) => {
                      if (recipientLabel && selectedEntries.length < 6) {
                        // Find the actual recipient data from the filtered list (which is already filtered by selectedYear)
                        const selectedRecipient = availableRecipients.find(
                          (r) => r.label === recipientLabel,
                        );

                        // Since availableRecipients is already filtered by selectedYear,
                        // the recipient should have the correct year
                        const actualYear =
                          selectedRecipient?.year || selectedYear;

                        // Double-check: the actualYear should match selectedYear since we filtered by it
                        if (actualYear !== selectedYear) {
                          // Year mismatch detected
                        }

                        handleAddRecipient(recipientLabel, actualYear); // Use the recipient's actual year from database
                      }
                    }}
                    options={availableRecipients.map((r) => ({
                      label: r.label,
                      value: r.label,
                    }))}
                    placeholder={
                      selectedEntries.length >= 6
                        ? "Maximum 6 recipients reached"
                        : "Search and select a recipient..."
                    }
                    searchPlaceholder="Search recipients..."
                    noResultsText="No recipients found"
                    className={
                      selectedEntries.length >= 6
                        ? "opacity-50 pointer-events-none"
                        : ""
                    }
                  />
                )}
                <p className="text-xs text-slate-500 mt-1">
                  {availableRecipients.length} recipient(s) available •{" "}
                  {selectedEntries.length}/6 total selected
                </p>
                {selectedEntries.length < 6 && (
                  <p className="text-xs text-teal-600 mt-1">
                    <i className="fa-solid fa-info-circle mr-1"></i>
                    You can select recipients from different years
                  </p>
                )}
              </div>
            )}

            {/* Quick Add Button/Form - Moved outside selectedYear conditional */}
            <div className="mt-3 pt-3 border-t border-slate-100">
              {!showQuickAddForm ? (
                <>
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    disabled={selectedEntries.length >= 6}
                    className="w-full px-3 py-2 text-sm font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-plus-circle"></i>
                    Add New Past Recipient
                  </button>
                  <p className="text-xs text-slate-500 mt-1 text-center">
                    Can't find a recipient? Add them to the database
                  </p>
                </>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-sm font-semibold text-slate-800">
                      {editingRecipientId
                        ? "Edit Recipient"
                        : "Add New Recipient"}
                    </h5>
                    <button
                      type="button"
                      onClick={handleQuickAddCancel}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <i className="fa-solid fa-times"></i>
                    </button>
                  </div>

                  {quickAddError && (
                    <div className="p-2 bg-red-50 text-red-700 text-xs rounded flex items-start gap-2">
                      <i className="fa-solid fa-exclamation-circle mt-0.5"></i>
                      <span>{quickAddError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {/* Company Name - Always show first, full width */}
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Company Name
                        {(() => {
                          const requirements = getCategoryRequirements(
                            data.awardTitle,
                          );
                          return requirements?.requiredFields.includes(
                            "company",
                          ) ? (
                            <span className="text-red-500"> *</span>
                          ) : (
                            <span className="text-slate-400 text-xs">
                              {" "}
                              (optional)
                            </span>
                          );
                        })()}
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={quickAddFormData.company}
                        onChange={handleQuickAddFormChange}
                        placeholder="Enter company name"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        required={(() => {
                          const requirements = getCategoryRequirements(
                            data.awardTitle,
                          );
                          return requirements?.requiredFields.includes(
                            "company",
                          );
                        })()}
                      />
                    </div>

                    {/* Title - Always show (optional for all categories) */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Title{" "}
                        <span className="text-slate-400 text-xs">
                          (optional)
                        </span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={quickAddFormData.title}
                        onChange={handleQuickAddFormChange}
                        placeholder="Enter job title (optional)"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      />
                    </div>

                    {/* Person Name - Only show for individual categories */}
                    {(() => {
                      const requirements = getCategoryRequirements(
                        data.awardTitle,
                      );
                      return requirements?.type === "INDIVIDUAL";
                    })() && (
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Person Name
                          {(() => {
                            const requirements = getCategoryRequirements(
                              data.awardTitle,
                            );
                            return requirements?.requiredFields.includes(
                              "name",
                            ) ? (
                              <span className="text-red-500"> *</span>
                            ) : (
                              <span className="text-slate-400 text-xs">
                                {" "}
                                (optional)
                              </span>
                            );
                          })()}
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={quickAddFormData.name}
                          onChange={handleQuickAddFormChange}
                          placeholder="Enter person name"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                          required={(() => {
                            const requirements = getCategoryRequirements(
                              data.awardTitle,
                            );
                            return requirements?.requiredFields.includes(
                              "name",
                            );
                          })()}
                        />
                      </div>
                    )}

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Year <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="year"
                        value={quickAddFormData.year}
                        onChange={handleQuickAddFormChange}
                        onWheel={(e) => e.target.blur()} // Prevent scroll from changing value when focused
                        min="1900"
                        max={new Date().getFullYear()}
                        pattern="\d{4}"
                        title="Please enter a 4-digit year between 1900 and current year"
                        placeholder="e.g. 2026"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        required
                      />
                      <div className="flex gap-1 mt-1.5">
                        <span className="text-xs text-slate-500">Quick:</span>
                        {[2024, 2023, 2022, 2021].map((y) => (
                          <button
                            key={y}
                            type="button"
                            onClick={() =>
                              setQuickAddFormData((prev) => ({
                                ...prev,
                                year: y.toString(),
                              }))
                            }
                            className="text-xs px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                          >
                            {y}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Description (optional)
                      </label>
                      <textarea
                        name="description"
                        value={quickAddFormData.description}
                        onChange={handleQuickAddFormChange}
                        rows={2}
                        placeholder="Additional details..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleQuickAddCancel}
                      disabled={quickAddLoading}
                      className="flex-1 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickAddSubmit}
                      disabled={quickAddLoading}
                      className="flex-1 px-3 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {quickAddLoading ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin"></i>
                          {editingRecipientId ? "Updating..." : "Saving..."}
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-check"></i>
                          {editingRecipientId ? "Update" : "Save & Select"}
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 text-center">
                    Category: {data.awardTitle || "Current Category"}
                    {(() => {
                      const requirements = getCategoryRequirements(
                        data.awardTitle,
                      );
                      if (requirements) {
                        return (
                          <span className="block mt-1">
                            <i className="fas fa-info-circle mr-1"></i>
                            {requirements.type === "INDIVIDUAL" &&
                              "Individual award - person name is required"}
                            {requirements.type === "COMPANY" &&
                              "Company award - company name is required, individual name is optional"}
                            {requirements.type === "ORGANIZATION" &&
                              "Organization award - organization name is required"}
                          </span>
                        );
                      }
                      return null;
                    })()}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {selectedEntries.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Selected Recipients ({selectedEntries.length}/6)
              </label>
              {selectedEntries.length > 6 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTrimToLimit}
                    className="text-xs font-medium text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded transition-colors"
                  >
                    <i className="fa-solid fa-scissors mr-1"></i>
                    Keep First 6
                  </button>
                  <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                    <i className="fa-solid fa-exclamation-triangle mr-1"></i>
                    Exceeds limit! Remove {selectedEntries.length - 6}
                  </span>
                </div>
              )}
            </div>
            {selectedEntries.length > 6 && (
              <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                <i className="fa-solid fa-info-circle mr-1"></i>
                Only the first 6 recipients will be displayed in the PDF. Please
                remove {selectedEntries.length - 6} recipient(s) or click "Keep
                First 6" to automatically trim.
              </div>
            )}
            {/* {allSelectedEntries.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-slate-500 mb-2">
                  Debug: Current activeGroups: {JSON.stringify(activeGroups.map(g => ({ year: g.year, count: g.entries.length })))}
                </div>
              </div>
            )} */}
            {allSelectedEntries.map((item, index) => (
              <div
                key={`${item.entry}-${index}`}
                className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                  index >= 6
                    ? "border-red-300 bg-red-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded flex-shrink-0 ${
                      index >= 6
                        ? "text-red-600 bg-red-100"
                        : "text-teal-600 bg-teal-50"
                    }`}
                  >
                    {item.year}
                  </span>
                  <span
                    className={`text-xs truncate ${
                      index >= 6 ? "text-red-700" : "text-slate-700"
                    }`}
                  >
                    {item.entry}
                  </span>
                  {index >= 6 && (
                    <span className="text-xs text-red-600 font-medium">
                      (Won't show in PDF)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEditRecipient(item.entry, item.year);
                    }}
                    className="text-slate-400 hover:text-teal-600 transition-colors"
                    title="Edit recipient"
                  >
                    <i className="fa-solid fa-pen-to-square"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveRecipient(item.entry)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                    title="Remove recipient"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const PDFCreate = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pdfRef = useRef(null);
  const userRef = useRef<PdfData["user"] | null>(null);
  const personImageFileUploadRef = useRef<FileUploadRef | null>(null);

  // Store previous profile image state for crop modal cancellation
  const [previousProfileImageState, setPreviousProfileImageState] = useState<{
    personImageUrl: string | null;
    sourceFile: File | null;
    readyForBackground: boolean;
    hasTransparency: boolean;
    backgroundColor: string;
    manualBackgroundEnabled: boolean;
  } | null>(null);

  // State to hold separated data for each template type
  const [templateDataMap, setTemplateDataMap] = useState<
    Record<string, PdfData>
  >({});

  const [data, setData] = useState<PdfData>({
    name: "",
    title: "",
    company: "",
    logoUrl: "",
    personImageUrl: "",
    coverImageUrl: "/cover-bg.png",
    year: "",
    currentDate: new Date().toISOString().split("T")[0],
    awardTitle: "",
    awardYear: "",
    categoryShort: "",
    templateType: "LEADERSHIP",
    officialStatementBody: DEFAULT_OFFICIAL_STATEMENT,
    presidentMessage: DEFAULT_PRESIDENT_MESSAGE,
    pastRecipients: [],
    pageFourHighlights: DEFAULT_PAGE_FOUR_HIGHLIGHTS,
    pageFourFeatureTitle: DEFAULT_PAGE_FOUR_FEATURE_TITLE,
    pageFourFeatureText: DEFAULT_PAGE_FOUR_FEATURE_TEXT,
    pageFiveExecutiveSummary: DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY,
    pageSixParams: DEFAULT_PAGE_SIX_PARAMS,
    pageSevenParams: DEFAULT_PAGE_SEVEN_PARAMS,
    sustainabilityOfficialStatement: DEFAULT_SUSTAINABILITY_OFFICIAL_STATEMENT,
    sustainabilityPastRecipients: [],
    pageFiveMethodologyTitle:
      DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TITLE,
    pageFiveMethodologyText: DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TEXT,
    pageFiveCriteriaTitle: DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TITLE,
    pageFiveCriteriaText: DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TEXT,
    pageFiveMetrics: DEFAULT_SUSTAINABILITY_PAGE_FIVE_METRICS,
    pageFiveExecutiveSummaryTitle: "EXECUTIVE SUMMARY",
    logoGrayBackground: true,
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [winners, setWinners] = useState([]);
  const [selectedWinnerId, setSelectedWinnerId] = useState("");
  const [showFloatingSaveButton, setShowFloatingSaveButton] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const mainContentRef = useRef<HTMLElement>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // AI Refinement State
  const [refinementModalOpen, setRefinementModalOpen] = useState(false);
  const [activeField, setActiveField] = useState("");
  const [activeContent, setActiveContent] = useState("");
  const [refinementLoading, setRefinementLoading] = useState(false);
  const [refinementError, setRefinementError] = useState("");

  // Image upload state
  const [winnerPhotoFile, setWinnerPhotoFile] = useState<File | null>(null);
  const [companyLogoFile, setCompanyLogoFile] = useState<File | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [profileImageSourceFile, setProfileImageSourceFile] =
    useState<File | null>(null);
  const [profileImageReadyForBackground, setProfileImageReadyForBackground] =
    useState(false);
  const [profileImageHasTransparency, setProfileImageHasTransparency] =
    useState(false);
  const [
    profileImageManualBackgroundEnabled,
    setProfileImageManualBackgroundEnabled,
  ] = useState(false);
  const [profileImageBackgroundColor, setProfileImageBackgroundColor] =
    useState(PROFILE_IMAGE_BG_WHITE);
  const [profileImageProcessing, setProfileImageProcessing] = useState(false);
  const [isCoverCropModalOpen, setIsCoverCropModalOpen] = useState(false);
  const [coverCropImageSrc, setCoverCropImageSrc] = useState("");
  const [logoGrayBackground, setLogoGrayBackground] = useState(true);

  const handleLogoGrayBackgroundChange = (value: boolean) => {
    setLogoGrayBackground(value);
    setData((prev) => ({
      ...prev,
      logoGrayBackground: value,
    }));
  };

  // Load winners list on mount and fetch user data
  useEffect(() => {
    const initializePage = async () => {
      setInitialLoading(true);
      await Promise.all([loadWinners(), loadUserData()]);

      // Check if winner ID is in URL params
      const winnerId = searchParams.get("winnerId");
      if (winnerId) {
        setSelectedWinnerId(winnerId);
        await loadWinnerData(winnerId);
      }

      setInitialLoading(false);
    };

    initializePage();
  }, [searchParams]);

  // Show floating save button on scroll
  useEffect(() => {
    // Wait for initialLoading to complete and winner to be selected before attaching scroll listener
    if (initialLoading || !selectedWinnerId) {
      setShowFloatingSaveButton(false);
      return;
    }

    const handleScroll = () => {
      const scrollThreshold = 200; // Show button after scrolling 200px

      // Get scroll from main element first, fallback to window
      const mainContent = mainContentRef.current;
      let scrollTop = 0;

      if (mainContent && mainContent.scrollTop > 0) {
        scrollTop = mainContent.scrollTop;
      } else {
        // Use window scroll
        scrollTop =
          window.scrollY ||
          window.pageYOffset ||
          document.documentElement.scrollTop;
      }

      if (scrollTop > scrollThreshold) {
        setShowFloatingSaveButton(true);
      } else {
        setShowFloatingSaveButton(false);
      }
    };

    // Try to attach to main element first
    const mainContent = mainContentRef.current;

    if (mainContent) {
      mainContent.addEventListener("scroll", handleScroll);
    }

    // Also listen to window scroll as fallback
    window.addEventListener("scroll", handleScroll);

    // Check initial scroll position
    handleScroll();

    // Cleanup function
    return () => {
      if (mainContent) {
        mainContent.removeEventListener("scroll", handleScroll);
      }
      window.removeEventListener("scroll", handleScroll);
    };
  }, [initialLoading, selectedWinnerId]);

  // Load user data from /auth/me API
  const loadUserData = async () => {
    try {
      const userData = await authService.getProfile();
      const resolvedUser = resolvePage17User(userData);

      userRef.current = resolvedUser;
      // Update data state with user information
      setData((prev) => ({
        ...prev,
        user: resolvedUser,
      }));
    } catch (err) {
      const fallbackUser = {
        name: "N/A",
        email: "N/A",
        phone: "N/A",
        profilePicture: "/profile.jpeg",
      };

      userRef.current = fallbackUser;
      // Set fallback user data
      setData((prev) => ({
        ...prev,
        user: fallbackUser,
      }));
    }
  };

  // Load all winners for dropdown
  const loadWinners = async () => {
    try {
      const response = await getWinners({ limit: 100 });
      setWinners(response.winners || []);
    } catch (err) {
      // Failed to load winners
    }
  };

  // Load winner data for PDF
  const loadWinnerData = async (winnerId: string) => {
    if (!winnerId) return;

    setLoading(true);
    setError("");

    try {
      const pdfData = await getWinnerPdfData(winnerId);

      const templateType = (pdfData.templateType ||
        "LEADERSHIP") as PdfData["templateType"];
      const templateDefaults = getTemplateDefaults(templateType);

      // Use the latest loaded user info even if state hasn't re-rendered yet.
      const stableUser = userRef.current || data.user;

      const fullData = {
        ...templateDefaults,
        ...pdfData,
        // Explicitly map basic winner info from API response
        name: pdfData.name || "",
        title: pdfData.title || "",
        company: pdfData.company || pdfData.companyName || "",
        year: pdfData.year || new Date().getFullYear().toString(),
        categoryShort: pdfData.categoryShort || "",
        // Map image URLs from API response - CRITICAL for images to display
        logoUrl: pdfData.logoUrl || "",
        personImageUrl: pdfData.personImageUrl || "",
        // Normalize enum-like award titles (e.g. ASIAS_MOST_ADMIRABLE_YOUNG_LEADERS)
        // so the edit interface shows readable text.
        awardTitle: formatEnumLabel(
          pdfData.awardTitle || templateDefaults.awardTitle || "",
        ),
        officialStatementBody: pdfData.officialStatementBody
          ? pdfData.officialStatementBody
          : templateDefaults.officialStatementBody ||
            DEFAULT_OFFICIAL_STATEMENT,
        presidentMessage: pdfData.presidentMessage
          ? pdfData.presidentMessage
          : templateDefaults.presidentMessage || DEFAULT_PRESIDENT_MESSAGE,
        pastRecipients:
          pdfData.pastRecipients && pdfData.pastRecipients.length > 0
            ? pdfData.pastRecipients
            : [],
        pageFourHighlights:
          pdfData.pageFourHighlights && pdfData.pageFourHighlights.length > 0
            ? pdfData.pageFourHighlights
            : templateDefaults.pageFourHighlights ||
              DEFAULT_PAGE_FOUR_HIGHLIGHTS,
        pageFourFeatureTitle:
          pdfData.pageFourFeatureTitle ||
          templateDefaults.pageFourFeatureTitle ||
          DEFAULT_PAGE_FOUR_FEATURE_TITLE,
        pageFourFeatureText:
          pdfData.pageFourFeatureText ||
          templateDefaults.pageFourFeatureText ||
          DEFAULT_PAGE_FOUR_FEATURE_TEXT,
        pageFiveExecutiveSummary:
          pdfData.pageFiveExecutiveSummary ||
          templateDefaults.pageFiveExecutiveSummary ||
          DEFAULT_PAGE_FIVE_EXECUTIVE_SUMMARY,
        sustainabilityOfficialStatement:
          templateType === "SUSTAINABILITY"
            ? pdfData.sustainabilityOfficialStatement !== undefined &&
              pdfData.sustainabilityOfficialStatement !== null
              ? pdfData.sustainabilityOfficialStatement
              : pdfData.officialStatementBody || // Use API data from officialStatementBody only if sustainabilityOfficialStatement is not set
                templateDefaults.sustainabilityOfficialStatement ||
                DEFAULT_SUSTAINABILITY_OFFICIAL_STATEMENT
            : pdfData.sustainabilityOfficialStatement,
        sustainabilityPastRecipients:
          templateType === "SUSTAINABILITY"
            ? pdfData.sustainabilityPastRecipients &&
              pdfData.sustainabilityPastRecipients.length > 0
              ? pdfData.sustainabilityPastRecipients
              : []
            : pdfData.sustainabilityPastRecipients,
        pageFiveMethodologyTitle:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveMethodologyTitle ||
              templateDefaults.pageFiveMethodologyTitle ||
              DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TITLE
            : pdfData.pageFiveMethodologyTitle,
        pageFiveMethodologyText:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveMethodologyText ||
              templateDefaults.pageFiveMethodologyText ||
              DEFAULT_SUSTAINABILITY_PAGE_FIVE_METHODOLOGY_TEXT
            : pdfData.pageFiveMethodologyText,
        pageFiveExecutiveSummaryTitle:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveExecutiveSummaryTitle || "EXECUTIVE SUMMARY"
            : pdfData.pageFiveExecutiveSummaryTitle,
        pageFiveCriteriaTitle:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveCriteriaTitle ||
              templateDefaults.pageFiveCriteriaTitle ||
              DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TITLE
            : pdfData.pageFiveCriteriaTitle,
        pageFiveCriteriaText:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveCriteriaText ||
              templateDefaults.pageFiveCriteriaText ||
              DEFAULT_SUSTAINABILITY_PAGE_FIVE_CRITERIA_TEXT
            : pdfData.pageFiveCriteriaText,
        pageFiveMetrics:
          templateType === "SUSTAINABILITY"
            ? pdfData.pageFiveMetrics && pdfData.pageFiveMetrics.length > 0
              ? pdfData.pageFiveMetrics
              : templateDefaults.pageFiveMetrics ||
                DEFAULT_SUSTAINABILITY_PAGE_FIVE_METRICS
            : pdfData.pageFiveMetrics,
        pageSixParams:
          templateType === "SUSTAINABILITY"
            ? buildSustainabilityPageSixParams(
                pdfData.pageSixParams,
                pdfData.pageSevenParams,
              )
            : pdfData.pageSixParams && pdfData.pageSixParams.length > 0
              ? pdfData.pageSixParams
              : templateDefaults.pageSixParams || DEFAULT_PAGE_SIX_PARAMS,
        pageSevenParams:
          templateType === "SUSTAINABILITY"
            ? []
            : pdfData.pageSevenParams && pdfData.pageSevenParams.length > 0
              ? pdfData.pageSevenParams
              : templateDefaults.pageSevenParams || DEFAULT_PAGE_SEVEN_PARAMS,
        // NON_WINNER specific fields - Use backend data directly, no fallbacks
        // This allows users to edit and save empty values without them reverting to defaults
        pageTwoTitle:
          templateType === "NON_WINNER"
            ? (pdfData.pageTwoTitle ?? DEFAULT_NON_WINNER_PAGE_TWO_TITLE)
            : pdfData.pageTwoTitle,
        evaluationCategoryApplied:
          templateType === "NON_WINNER"
            ? formatEnumLabel(
                pdfData.evaluationCategoryApplied ??
                  DEFAULT_NON_WINNER_CATEGORY_APPLIED,
              )
            : pdfData.evaluationCategoryApplied,
        evaluationSummaryIntroHeading:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryIntroHeading ??
              DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_HEADING)
            : pdfData.evaluationSummaryIntroHeading,
        evaluationSummaryIntroText:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryIntroText ??
              DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_TEXT)
            : pdfData.evaluationSummaryIntroText,
        evaluationSummaryListHeading:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryListHeading ??
              DEFAULT_NON_WINNER_EVALUATION_LIST_HEADING)
            : pdfData.evaluationSummaryListHeading,
        evaluationSummaryListItems:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryListItems ??
              DEFAULT_NON_WINNER_EVALUATION_LIST_ITEMS)
            : pdfData.evaluationSummaryListItems,
        evaluationSummaryMidHeading:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryMidHeading ??
              DEFAULT_NON_WINNER_EVALUATION_MID_HEADING)
            : pdfData.evaluationSummaryMidHeading,
        evaluationSummaryMidText:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryMidText ??
              DEFAULT_NON_WINNER_EVALUATION_MID_TEXT)
            : pdfData.evaluationSummaryMidText,
        evaluationSummaryFinalHeading:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryFinalHeading ??
              DEFAULT_NON_WINNER_EVALUATION_FINAL_HEADING)
            : pdfData.evaluationSummaryFinalHeading,
        evaluationSummaryFinalText:
          templateType === "NON_WINNER"
            ? (pdfData.evaluationSummaryFinalText ??
              DEFAULT_NON_WINNER_EVALUATION_FINAL_TEXT)
            : pdfData.evaluationSummaryFinalText,
        // Preserve user data for Page 17 contact section
        user: stableUser,
      };

      const loadedLogoGrayBackground = pdfData.logoGrayBackground ?? true;

      // Ensure we never drop user info when we replace the full PDF data object.
      const mergedData = {
        ...fullData,
        user: fullData.user || stableUser,
        logoGrayBackground: loadedLogoGrayBackground,
      };

      setLogoGrayBackground(loadedLogoGrayBackground);

      setProfileImageSourceFile(null);
      setProfileImageReadyForBackground(false);
      setProfileImageHasTransparency(false);
      setProfileImageManualBackgroundEnabled(false);
      setProfileImageBackgroundColor(PROFILE_IMAGE_BG_WHITE);

      setData(mergedData);
      // Initialize the map with the loaded data for its template type
      setTemplateDataMap({
        [mergedData.templateType || "LEADERSHIP"]: mergedData,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load winner data");
    } finally {
      setLoading(false);
    }
  };

  // Handle winner selection
  const handleWinnerSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const winnerId = e.target.value;
    setSelectedWinnerId(winnerId);
    if (winnerId) {
      loadWinnerData(winnerId);
    }
  };

  // Handle template type change
  const handleTemplateChange = (newType: PdfData["templateType"]) => {
    if (!newType) return;

    const currentType = data.templateType || "LEADERSHIP";

    // Save current template data INCLUDING images
    setTemplateDataMap((prev) => ({
      ...prev,
      [currentType]: {
        ...data,
        logoUrl: data.logoUrl,
        personImageUrl: data.personImageUrl,
        user: userRef.current || data.user,
        logoGrayBackground,
      },
    }));

    const savedData = templateDataMap[newType];

    if (savedData) {
      setData({
        ...savedData,
        // Preserve images from saved data or current data
        logoUrl: savedData.logoUrl || data.logoUrl || "",
        personImageUrl: savedData.personImageUrl || data.personImageUrl || "",
        user: userRef.current || savedData.user || data.user,
        logoGrayBackground: savedData.logoGrayBackground ?? logoGrayBackground,
      });
      setLogoGrayBackground(savedData.logoGrayBackground ?? logoGrayBackground);
      return;
    }

    setData((prev) => ({
      ...prev,
      ...getTemplateDefaults(newType),
      templateType: newType,
      // CRITICAL: Set images AFTER defaults to prevent overwriting
      logoUrl: prev.logoUrl || "",
      personImageUrl: prev.personImageUrl || "",
      user: userRef.current || prev.user,
      logoGrayBackground,
    }));
  };

  useEffect(() => {
    if (data.templateType !== "SUSTAINABILITY") {
      return;
    }

    const normalizedPageSixParams = buildSustainabilityPageSixParams(
      data.pageSixParams,
      data.pageSevenParams,
    );

    const hasLegacyPageSeven = (data.pageSevenParams?.length || 0) > 0;
    const pageSixChanged =
      JSON.stringify(data.pageSixParams || []) !==
      JSON.stringify(normalizedPageSixParams);

    if (!hasLegacyPageSeven && !pageSixChanged) {
      return;
    }

    setData((prev) => ({
      ...prev,
      pageSixParams: normalizedPageSixParams,
      pageSevenParams: [],
    }));
  }, [data.templateType, data.pageSixParams, data.pageSevenParams]);

  // Sync data.user changes to userRef for PDF download
  useEffect(() => {
    if (data.user) {
      userRef.current = data.user;
    }
  }, [data.user]);

  // Generate AI content for selected winner
  const generateAiContent = async (winnerId: string) => {
    if (!winnerId) return;

    setIsGeneratingAi(true);
    setError("");

    try {
      toast.loading("Generating AI content...", { id: "ai-generate" });

      // Call the generate AI content service
      await generateWinnerAiContent(winnerId);

      // Reload the winner data to get the updated AI content
      await loadWinnerData(winnerId);

      toast.success(
        "AI content regenerated successfully! The PDF has been updated with fresh personalized content.",
        { id: "ai-generate" },
      );
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || "Failed to generate AI content";
      setError(errorMessage);
      toast.error(errorMessage, { id: "ai-generate" });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Validate required fields based on template type
  const validateRequiredFields = (): boolean => {
    const errors: Record<string, string> = {};

    // Template type is required
    if (!data.templateType) {
      errors.templateType = "Template type is required";
      setValidationErrors(errors);
      setError("Please select a template type");
      return false;
    }

    // Award Title/Category is required
    if (!data.awardTitle || data.awardTitle.trim() === "") {
      errors.awardTitle = "Award category is required";
    }

    // Common required fields for all templates
    if (!data.year || data.year.trim() === "") {
      errors.year = "Year is required";
    }

    if (!data.awardYear || data.awardYear.trim() === "") {
      errors.awardYear = "Award Year is required";
    }

    // Template-specific required fields
    if (data.templateType === "ENTERPRISE") {
      if (!data.logoUrl || data.logoUrl.trim() === "") {
        errors.logoUrl = "Company Logo is required for Enterprise template";
      }
      if (!data.company || data.company.trim() === "") {
        errors.company = "Company Name is required for Enterprise template";
      }
    }

    if (data.templateType === "LEADERSHIP") {
      if (!data.personImageUrl || data.personImageUrl.trim() === "") {
        errors.personImageUrl =
          "Winner Photo is required for Leadership template";
      }
      if (!data.name || data.name.trim() === "") {
        errors.name = "Winner Name is required for Leadership template";
      }
    }

    if (data.templateType === "SUSTAINABILITY") {
      if (!data.logoUrl || data.logoUrl.trim() === "") {
        errors.logoUrl = "Company Logo is required for Sustainability template";
      }
      if (!data.company || data.company.trim() === "") {
        errors.company = "Company Name is required for Sustainability template";
      }
    }

    if (data.templateType === "NON_WINNER") {
      if (!data.year || data.year.trim() === "") {
        errors.year = "Year is required";
      }
      if (!data.name || data.name.trim() === "") {
        errors.name = "Nominee name is required for Non-Winner template";
      }
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      const errorMessages = Object.values(errors).join(", ");
      setError(`Please fix the following errors: ${errorMessages}`);
      return false;
    }

    return true;
  };

  // Save PDF content changes
  const savePdfContent = async () => {
    if (!selectedWinnerId) return;

    // Validate required fields
    if (!validateRequiredFields()) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccessMessage("");
    setValidationErrors({});

    try {
      // Step 1: Upload new images if any
      let newWinnerPhotoUrl = data.personImageUrl;
      let newCompanyLogoUrl = data.logoUrl;

      if (winnerPhotoFile || companyLogoFile) {
        setUploadingImages(true);

        const uploadResults = (await uploadImagesParallel(
          {
            photo: winnerPhotoFile,
            logo: companyLogoFile,
          },
          {
            photo: "aces-awards/winners",
            logo: "aces-awards/logos",
          },
        )) as { photoUrl?: string; logoUrl?: string };

        if (uploadResults.photoUrl) {
          newWinnerPhotoUrl = uploadResults.photoUrl;
        }
        if (uploadResults.logoUrl) {
          newCompanyLogoUrl = uploadResults.logoUrl;
        }

        setUploadingImages(false);
      }

      // Step 2: Build save payload with new image URLs
      const dataToSave = buildPdfSavePayload({
        ...data,
        personImageUrl: newWinnerPhotoUrl,
        logoUrl: newCompanyLogoUrl,
        logoGrayBackground,
      });

      // Step 3: Update winner in database (including images)

      // We need to also update the basic winner info with new image URLs
      if (winnerPhotoFile || companyLogoFile) {
        // Call the PATCH /api/winners/:id endpoint to update images
        await api.patch(`/winners/${selectedWinnerId}`, {
          winnerPhoto: newWinnerPhotoUrl,
          companyLogo: newCompanyLogoUrl,
        });
      }

      const response = await updateWinnerPdfContent(
        selectedWinnerId,
        dataToSave,
      );

      setSuccessMessage("PDF content and images saved successfully!");

      // Show success toast
      toast.success("Report saved successfully!", {
        id: "save-pdf",
        duration: 3000,
      });

      // Clear image file states
      setWinnerPhotoFile(null);
      setCompanyLogoFile(null);

      // Update local state with saved data instead of reloading to preserve user changes
      setData((prev) => ({
        ...prev,
        logoUrl: newCompanyLogoUrl,
        personImageUrl: newWinnerPhotoUrl,
        logoGrayBackground,
        // Ensure sustainabilityOfficialStatement is preserved
        sustainabilityOfficialStatement: prev.sustainabilityOfficialStatement,
      }));

      // Update the template data map with the fresh data
      setTemplateDataMap((prev) => ({
        ...prev,
        [data.templateType || "LEADERSHIP"]: {
          ...data,
          logoUrl: newCompanyLogoUrl,
          personImageUrl: newWinnerPhotoUrl,
          logoGrayBackground,
          sustainabilityOfficialStatement: data.sustainabilityOfficialStatement,
        },
      }));

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      const backendMessage =
        err.response?.data?.message || err.response?.data?.error;
      setError(backendMessage || "Failed to save PDF content");
      toast.error(backendMessage || "Failed to save PDF content", {
        id: "save-pdf",
      });
    } finally {
      setSaving(false);
      setUploadingImages(false);
    }
  };

  // Open refinement modal for a specific field
  const handleOpenRefinement = (field: string, currentContent: string) => {
    setActiveField(field);
    setActiveContent(currentContent);
    setRefinementError("");
    setRefinementModalOpen(true);
  };

  // Submit refinement request
  const handleRefinementSubmit = async (instruction: string) => {
    if (!selectedWinnerId || !activeField) return;

    setRefinementLoading(true);
    setRefinementError("");

    try {
      const response = await refineWinnerContent(
        selectedWinnerId,
        activeField,
        activeContent,
        instruction,
      );

      // API returns the refined content but doesn't save it.
      // We need to update the local state so the user sees it and can save it.
      // Assuming response has 'refinedContent' or is the content string itself.
      const refinedContent =
        response.refinedContent ||
        response.content ||
        (typeof response === "string" ? response : "");

      if (refinedContent) {
        setData((prev) => {
          const newData = JSON.parse(JSON.stringify(prev));
          // Handle nested paths support (e.g. pageFourHighlights[0].title)
          const keys = activeField
            .toString()
            .replace(/\[(\d+)\]/g, ".$1")
            .split(".");
          let current = newData;
          for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (current[key] === undefined) {
              current[key] = isNaN(Number(keys[i + 1])) ? {} : [];
            }
            current = current[key];
          }
          current[keys[keys.length - 1]] = refinedContent;
          return newData;
        });

        setRefinementModalOpen(false);
        toast.success("Content refined successfully");
      } else {
        throw new Error("No content returned from refinement API");
      }
    } catch (err: any) {
      setRefinementError(
        err.response?.data?.message ||
          "Failed to refine content. Please try again.",
      );
    } finally {
      setRefinementLoading(false);
    }
  };

  const handleInputChange =
    (field: keyof PdfData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;

      // Clear validation error for this field when user starts typing
      if (validationErrors[field]) {
        setValidationErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }

      // Year validation for year and awardYear fields
      if (field === "year" || field === "awardYear") {
        const currentYear = new Date().getFullYear();
        // Allow empty or only digits (max 4 digits)
        if (value === "" || /^\d{0,4}$/.test(value)) {
          // If 4 digits entered, check if it's within valid range
          if (value.length === 4) {
            const yearNum = parseInt(value, 10);
            if (yearNum < 1900 || yearNum > currentYear) {
              return; // Don't update if out of range
            }
          }
          setData((prev) => ({ ...prev, [field]: value }));
        }
        return;
      }

      setData((prev) => ({ ...prev, [field]: value }));
    };

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () =>
        reject(new Error("Failed to read selected image."));
      reader.readAsDataURL(file);
    });

  const processCoverProfileImage = async (file: File) => {
    setProfileImageProcessing(true);
    setError("");

    try {
      const processedImage = await processProfileImageFile(
        file,
        PROFILE_IMAGE_BG_WHITE,
      );

      setProfileImageSourceFile(file);
      setProfileImageReadyForBackground(true);
      setProfileImageHasTransparency(processedImage.hasTransparency);
      setProfileImageManualBackgroundEnabled(false);
      setProfileImageBackgroundColor(PROFILE_IMAGE_BG_WHITE);
      setWinnerPhotoFile(processedImage.uploadFile);
      setData((prev) => ({
        ...prev,
        personImageUrl: processedImage.previewDataUrl,
      }));
    } catch {
      setError("Failed to process the winner photo. Please try another image.");
    } finally {
      setProfileImageProcessing(false);
    }
  };

  const handleCoverCropCancel = () => {
    setIsCoverCropModalOpen(false);
    setCoverCropImageSrc("");

    // Revert FileUpload local preview
    if (personImageFileUploadRef.current) {
      personImageFileUploadRef.current.revertLocalPreview();
    }

    // Revert to previous profile image state if it exists
    if (previousProfileImageState) {
      setData((prev) => ({
        ...prev,
        personImageUrl: previousProfileImageState.personImageUrl,
      }));
      setProfileImageSourceFile(previousProfileImageState.sourceFile);
      setProfileImageReadyForBackground(
        previousProfileImageState.readyForBackground,
      );
      setProfileImageHasTransparency(previousProfileImageState.hasTransparency);
      setProfileImageBackgroundColor(previousProfileImageState.backgroundColor);
      setProfileImageManualBackgroundEnabled(
        previousProfileImageState.manualBackgroundEnabled,
      );
      setPreviousProfileImageState(null);
    }
  };

  const handleCoverCropConfirm = async (
    croppedFile: File,
    previewUrl: string,
  ) => {
    setIsCoverCropModalOpen(false);
    setCoverCropImageSrc("");
    setPreviousProfileImageState(null); // Clear previous state since crop was confirmed
    await processCoverProfileImage(croppedFile);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleFileUpload = (field: keyof PdfData) => async (file: File) => {
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    if (field === "personImageUrl") {
      try {
        // Store current state before opening crop modal
        setPreviousProfileImageState({
          personImageUrl: data.personImageUrl,
          sourceFile: profileImageSourceFile,
          readyForBackground: profileImageReadyForBackground,
          hasTransparency: profileImageHasTransparency,
          backgroundColor: profileImageBackgroundColor,
          manualBackgroundEnabled: profileImageManualBackgroundEnabled,
        });

        const imageSrc = await fileToDataUrl(file);
        setCoverCropImageSrc(imageSrc);
        setIsCoverCropModalOpen(true);
      } catch {
        setError(
          "Failed to load image for cropping. Please try another image.",
        );
      }

      return;
    }

    // Store the file for later upload
    if (field === "logoUrl") {
      setCompanyLogoFile(file);
    }

    // Create preview URL for immediate display
    const previewUrl = URL.createObjectURL(file);
    setData((prev) => ({ ...prev, [field]: previewUrl }));
  };

  const handleFileRemove = (field: keyof PdfData) => () => {
    // Clear the file and preview
    if (field === "personImageUrl") {
      setWinnerPhotoFile(null);
      setProfileImageSourceFile(null);
      setProfileImageReadyForBackground(false);
      setProfileImageHasTransparency(false);
      setProfileImageManualBackgroundEnabled(false);
      setProfileImageBackgroundColor(PROFILE_IMAGE_BG_WHITE);
    } else if (field === "logoUrl") {
      setCompanyLogoFile(null);
    }
    setData((prev) => ({ ...prev, [field]: "" }));
  };

  const handleProfileImageBackgroundChange = async (color: string) => {
    if (!profileImageSourceFile) {
      return;
    }

    if (!profileImageHasTransparency && !profileImageManualBackgroundEnabled) {
      return;
    }

    setProfileImageProcessing(true);
    setError("");

    try {
      const flattenedImage = await applyProfileImageBackground(
        profileImageSourceFile,
        color,
        !profileImageHasTransparency,
      );
      setProfileImageBackgroundColor(color);
      setWinnerPhotoFile(flattenedImage.uploadFile);
      setData((prev) => ({
        ...prev,
        personImageUrl: flattenedImage.previewDataUrl,
      }));
    } catch {
      setError("Failed to update the profile image background.");
    } finally {
      setProfileImageProcessing(false);
    }
  };

  const handleToggleProfileManualBackground = async (enabled: boolean) => {
    if (!profileImageSourceFile || profileImageHasTransparency) {
      return;
    }

    setProfileImageManualBackgroundEnabled(enabled);
    setProfileImageProcessing(true);
    setError("");

    try {
      const processedImage = await processProfileImageFile(
        profileImageSourceFile,
        profileImageBackgroundColor,
        enabled,
      );

      setWinnerPhotoFile(processedImage.uploadFile);
      setData((prev) => ({
        ...prev,
        personImageUrl: processedImage.previewDataUrl,
      }));
    } catch {
      setError("Failed to update manual background mode.");
    } finally {
      setProfileImageProcessing(false);
    }
  };

  const exportLabel = (() => {
    const templateType = data.templateType || "LEADERSHIP";

    if (templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY") {
      return (data.company || data.name || "").trim();
    }

    return (data.name || "").trim();
  })();

  const canDownloadPdf = Boolean(exportLabel) && !downloading;

  const exportFilename = (() => {
    const safeLabel = (exportLabel || "winner")
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const safeYear = (data.year || "document").trim() || "document";

    return `${safeYear}_${safeLabel || "winner"}.pdf`;
  })();

  const handleDownloadPdf = async () => {
    if (!canDownloadPdf) return;

    setDownloading(true);
    try {
      const latestUser = userRef.current || data.user;
      const shouldSyncUser =
        !!latestUser &&
        (data.user?.name !== latestUser.name ||
          data.user?.email !== latestUser.email ||
          data.user?.phone !== latestUser.phone ||
          data.user?.profilePicture !== latestUser.profilePicture);

      if (latestUser && shouldSyncUser) {
        setData((prev) => ({ ...prev, user: latestUser }));
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
      }

      const { failedPages } = await exportPdfFromElement(
        pdfRef.current,
        exportFilename,
      );

      if (failedPages.length) {
        toast.error(
          `PDF downloaded with missing pages: ${failedPages.join(", ")}`,
          {
            id: "download-pdf",
            duration: 5000,
          },
        );
      } else {
        toast.success("PDF downloaded successfully!", {
          id: "download-pdf",
          duration: 3000,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to download PDF";
      toast.error(errorMessage, { id: "download-pdf" });
    } finally {
      setDownloading(false);
    }
  };

  const handleTemplateSelect = (templateType: string) => {
    setShowTemplateModal(false);
    navigate(`/winners/new?template=${templateType}`);
  };

  return (
    <div className="flex min-h-screen text-slate-700 bg-slate-50 overflow-x-hidden max-w-full">
      <Sidebar
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        {initialLoading ? (
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 2xl:p-10 3xl:p-12 4xl:p-16 bg-slate-50">
            <div className="w-full max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[1800px] 4xl:max-w-[2200px] mx-auto">
              <div className="mb-6">
                <div className="animate-pulse">
                  <div className="h-8 bg-slate-200 rounded w-48 mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-64"></div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-6 mb-8 shadow-sm">
                <div className="animate-pulse space-y-4">
                  <div className="h-6 bg-slate-200 rounded w-64"></div>
                  <div className="h-12 bg-slate-200 rounded w-full"></div>
                </div>
              </div>

              <PDFSkeletonLoader />
            </div>
          </main>
        ) : (
          <main
            ref={mainContentRef}
            className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 2xl:p-10 3xl:p-12 4xl:p-16 bg-slate-50"
          >
            <div className="w-full max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[1800px] 4xl:max-w-[2200px] mx-auto">
              {/* Rest of content */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    Templates
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Build and export your PDF report
                    {data.templateType && (
                      <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                        Template: {data.templateType}
                      </span>
                    )}
                    {!data.templateType && (
                      <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        No Template Selected
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTemplateModal(true)}
                    className="inline-flex items-center px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    <i className="fa-solid fa-plus mr-2"></i>
                    New Winner
                  </button>

                  <button
                    type="button"
                    onClick={savePdfContent}
                    disabled={!selectedWinnerId || saving || uploadingImages}
                    className="inline-flex items-center px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {uploadingImages ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                        Uploading Images...
                      </>
                    ) : saving ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-save mr-2"></i>
                        Save Changes
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={!canDownloadPdf}
                    className="inline-flex items-center px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {downloading ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                        Downloading...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-download mr-2"></i>
                        Download PDF
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Hidden Export PDF Component */}
              <div
                style={{
                  position: "fixed",
                  left: 0,
                  top: 0,
                  opacity: 0,
                  pointerEvents: "none",
                  zIndex: -1,
                  width: "210mm",
                }}
              >
                <PdfDocument
                  ref={pdfRef}
                  data={{
                    ...data,
                    logoGrayBackground,
                  }}
                  key={`${data.templateType}-${data.logoUrl}-${data.personImageUrl}-${logoGrayBackground}`}
                />
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-circle-exclamation text-red-500 mr-2"></i>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              {successMessage && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-check-circle text-green-500 mr-2"></i>
                    <p className="text-sm text-green-700">{successMessage}</p>
                  </div>
                </div>
              )}

              <RefinementModal
                isOpen={refinementModalOpen}
                onClose={() => setRefinementModalOpen(false)}
                onSubmit={handleRefinementSubmit}
                currentContent={activeContent}
                fieldName={activeField}
                isLoading={refinementLoading}
                error={refinementError}
              />

              <TemplateSelectionModal
                isOpen={showTemplateModal}
                onClose={() => setShowTemplateModal(false)}
                onSelectTemplate={handleTemplateSelect}
              />

              <ImageCropModal
                isOpen={isCoverCropModalOpen}
                imageSrc={coverCropImageSrc}
                onCancel={handleCoverCropCancel}
                onConfirm={handleCoverCropConfirm}
                title="Adjust Cover Profile Image"
                cropShape="circle"
              />

              <div className="bg-white rounded-lg border border-slate-200 p-6 mb-8 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  Winner Selection & AI Content
                </h2>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <i className="fa-solid fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                    <div>
                      <h4 className="text-sm font-medium text-green-900 mb-1">
                        AI Content Auto-Generated
                      </h4>
                      <p className="text-sm text-green-700">
                        When winners are created, AI content is automatically
                        generated for all PDF sections. You can edit the content
                        below or use "Regenerate AI Content" to create new
                        content.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                  <Dropdown
                    label="Select Winner to Auto-fill"
                    value={selectedWinnerId}
                    onChange={(value: string) => {
                      setSelectedWinnerId(value);
                      if (value) {
                        loadWinnerData(value);
                      }
                    }}
                    options={[
                      { value: "", label: "-- Select a winner --" },
                      ...winners.map((winner: any) => ({
                        value: winner.id,
                        label: `${winner.name} (${winner.year}) - ${winner.templateType}`,
                      })),
                    ]}
                    placeholder="-- Select a winner --"
                    className="block"
                  />

                  {selectedWinnerId && (
                    <div className="mt-4">
                      <button
                        onClick={() => generateAiContent(selectedWinnerId)}
                        disabled={isGeneratingAi}
                        className="w-full px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium shadow-sm flex items-center justify-center gap-2"
                      >
                        {isGeneratingAi ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin"></i>
                            Regenerating AI Content...
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-wand-magic-sparkles"></i>
                            Regenerate AI Content
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Template Type Selector */}
                {selectedWinnerId && (
                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900 mb-3">
                      Template Type (Read-only)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        {
                          value: "LEADERSHIP",
                          label: "Leadership",
                          description: "17 pages - Individual leaders",
                          pages: 17,
                        },
                        {
                          value: "ENTERPRISE",
                          label: "Enterprise",
                          description: "17 pages - Business focused",
                          pages: 17,
                        },
                        {
                          value: "SUSTAINABILITY",
                          label: "Sustainability",
                          description: "Dynamic pages - Environmental focus",
                          pages: null,
                        },
                        {
                          value: "NON_WINNER",
                          label: "Non-Winner",
                          description: "7 pages - Participation certificate",
                          pages: 7,
                        },
                      ].map((template) => {
                        // Calculate actual page count for sustainability template
                        let displayPages = template.pages;
                        if (
                          template.value === "SUSTAINABILITY" &&
                          data.templateType === "SUSTAINABILITY"
                        ) {
                          displayPages = calculateSustainabilityPageCount(
                            data.pageSixParams,
                            data.pageSevenParams,
                          );
                        }

                        return (
                          <label
                            key={template.value}
                            className={`relative flex flex-col p-3 border-2 rounded-lg transition-all ${
                              data.templateType === template.value
                                ? "border-teal-600 bg-teal-50"
                                : "border-slate-200 bg-slate-50 opacity-60"
                            }`}
                          >
                            <input
                              type="radio"
                              name="templateType"
                              value={template.value}
                              checked={data.templateType === template.value}
                              disabled={true}
                              className="sr-only"
                            />
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-sm font-medium text-slate-900">
                                  {template.label}
                                </div>
                                <div className="text-xs text-slate-500 mt-1">
                                  {displayPages
                                    ? `${displayPages} pages`
                                    : "Dynamic"}
                                </div>
                              </div>
                              {data.templateType === template.value && (
                                <i className="fa-solid fa-circle-check text-teal-600"></i>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">
                              {template.description}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <div className="mt-3 text-xs text-slate-500">
                      <i className="fa-solid fa-lock mr-1"></i>
                      Template type cannot be changed after winner creation. The
                      template type is set when creating the winner.
                    </div>
                  </div>
                )}
              </div>

              {selectedWinnerId ? (
                loading ? (
                  <PDFSkeletonLoader />
                ) : (
                  <div className="space-y-16">
                    {/* Render template-specific editing interface */}
                    {data.templateType === "ENTERPRISE" ? (
                      <EnterpriseEditingInterface
                        data={data}
                        setData={setData}
                        handleInputChange={handleInputChange}
                        handleFileUpload={handleFileUpload}
                        handleFileRemove={handleFileRemove}
                        onRefine={handleOpenRefinement}
                        validationErrors={validationErrors}
                        personImageFileUploadRef={personImageFileUploadRef}
                        logoGrayBackground={logoGrayBackground}
                        setLogoGrayBackground={handleLogoGrayBackgroundChange}
                      />
                    ) : data.templateType === "SUSTAINABILITY" ? (
                      <SustainabilityEditingInterface
                        data={data}
                        setData={setData}
                        handleInputChange={handleInputChange}
                        handleFileUpload={handleFileUpload}
                        handleFileRemove={handleFileRemove}
                        onRefine={handleOpenRefinement}
                        validationErrors={validationErrors}
                        personImageFileUploadRef={personImageFileUploadRef}
                        logoGrayBackground={logoGrayBackground}
                        setLogoGrayBackground={handleLogoGrayBackgroundChange}
                      />
                    ) : data.templateType === "NON_WINNER" ? (
                      <NonWinnerEditingInterface
                        data={data}
                        setData={setData}
                        handleInputChange={handleInputChange}
                        handleFileUpload={handleFileUpload}
                        handleFileRemove={handleFileRemove}
                        onRefine={handleOpenRefinement}
                        validationErrors={validationErrors}
                        personImageFileUploadRef={personImageFileUploadRef}
                      />
                    ) : (
                      <LeadershipEditingInterface
                        data={data}
                        setData={setData}
                        handleInputChange={handleInputChange}
                        handleFileUpload={handleFileUpload}
                        handleFileRemove={handleFileRemove}
                        onRefine={handleOpenRefinement}
                        profileImageReadyForBackground={
                          profileImageReadyForBackground
                        }
                        profileImageHasTransparency={
                          profileImageHasTransparency
                        }
                        profileImageManualBackgroundEnabled={
                          profileImageManualBackgroundEnabled
                        }
                        profileImageBackgroundColor={
                          profileImageBackgroundColor
                        }
                        profileImageProcessing={profileImageProcessing}
                        onProfileImageBackgroundChange={
                          handleProfileImageBackgroundChange
                        }
                        onToggleProfileManualBackground={
                          handleToggleProfileManualBackground
                        }
                        validationErrors={validationErrors}
                        personImageFileUploadRef={personImageFileUploadRef}
                        logoGrayBackground={logoGrayBackground}
                        setLogoGrayBackground={handleLogoGrayBackgroundChange}
                      />
                    )}
                  </div>
                )
              ) : (
                <div className="flex items-center justify-center min-h-[500px] border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
                  <div className="text-center p-8">
                    <div className="inline-block p-4 rounded-full bg-slate-100 mb-4">
                      <i className="fa-solid fa-file-pdf text-4xl text-slate-300"></i>
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">
                      No Winner Selected
                    </h3>
                    <p className="text-slate-500 mt-2">
                      Please select a winner from the dropdown above to start
                      editing.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </main>
        )}
      </div>

      {/* Floating Save Button - Visible when winner is selected, modal is not open, and scrolled down */}
      {!initialLoading &&
        selectedWinnerId &&
        !refinementModalOpen &&
        showFloatingSaveButton && (
          <button
            type="button"
            onClick={savePdfContent}
            disabled={saving || uploadingImages}
            className="fixed bottom-8 right-8 z-40 inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-full hover:bg-teal-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {uploadingImages ? (
              <>
                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                Uploading...
              </>
            ) : saving ? (
              <>
                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                Saving...
              </>
            ) : (
              <>
                <i className="fa-solid fa-save mr-2"></i>
                Save
              </>
            )}
          </button>
        )}
    </div>
  );
};

// Page 17 Contact Editor Component
const Page17ContactEditor = ({
  data,
  setData,
  Comp,
  pageNumber = 17,
  personImageFileUploadRef,
}: {
  data: PdfData;
  setData: Dispatch<SetStateAction<PdfData>>;
  Comp: React.ComponentType<{ data: PdfData; pageNumber?: string }>;
  pageNumber?: number;
  personImageFileUploadRef: React.RefObject<FileUploadRef | null>;
}) => {
  const dispatch = useDispatch();
  const reduxUser = useSelector((state: any) => state.auth.user);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [localUser, setLocalUser] = useState(
    data.user || { name: "", phone: "", profilePicture: "" },
  );
  const [phoneError, setPhoneError] = useState<string>("");
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [croppedPreview, setCroppedPreview] = useState<string>("");

  // Store previous profile image state for crop modal cancellation (Page17ContactEditor)
  const [previousContactImageState, setPreviousContactImageState] = useState<{
    profilePicture: string;
    croppedPreview: string;
  } | null>(null);

  useEffect(() => {
    if (data.user) {
      setLocalUser(data.user);
      setCroppedPreview("");
    }
  }, [data.user]);

  const updateReduxUser = (updates: Partial<typeof reduxUser>) => {
    if (reduxUser) {
      const updatedUser = { ...reduxUser, ...updates };
      dispatch(
        setCredentials({
          user: updatedUser,
          accessToken: localStorage.getItem("accessToken"),
        }),
      );
    }
  };

  const validatePhoneNumber = (phone: string): boolean => {
    if (!phone || phone.trim() === "") {
      setPhoneError("");
      return true; // Allow empty phone number
    }

    // Remove all spaces, dashes, and parentheses for validation
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, "");

    // Check if it contains only digits and optional + at the start
    const phoneRegex = /^\+?[0-9]{7,15}$/;

    if (!phoneRegex.test(cleanPhone)) {
      setPhoneError(
        "Please enter a valid phone number (7-15 digits, optional + prefix)",
      );
      return false;
    }

    setPhoneError("");
    return true;
  };

  const handleUserFieldChange =
    (field: "name" | "phone") => (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setLocalUser((prev) => ({ ...prev, [field]: value }));

      // Validate phone number on change
      if (field === "phone") {
        validatePhoneNumber(value);
      }
    };

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () =>
        reject(new Error("Failed to read selected image."));
      reader.readAsDataURL(file);
    });

  const handleProfileImageUpload = async (file: File) => {
    if (!file) return;

    try {
      // Store current state before opening crop modal
      setPreviousContactImageState({
        profilePicture: localUser.profilePicture || "",
        croppedPreview: croppedPreview,
      });

      const imageSrc = await fileToDataUrl(file);
      setCropImageSrc(imageSrc);
      setIsCropModalOpen(true);
    } catch (error) {
      setUpdateMessage({
        type: "error",
        text: "Failed to load image for cropping",
      });
      toast.error("Failed to load image for cropping");
    }
  };

  const handleCropCancel = () => {
    setIsCropModalOpen(false);
    setCropImageSrc("");

    // Revert FileUpload local preview
    if (personImageFileUploadRef.current) {
      personImageFileUploadRef.current.revertLocalPreview();
    }

    // Revert to previous profile image state if it exists
    if (previousContactImageState) {
      setLocalUser((prev) => ({
        ...prev,
        profilePicture: previousContactImageState.profilePicture,
      }));
      setCroppedPreview(previousContactImageState.croppedPreview);
      setPreviousContactImageState(null);
    }
  };

  const handleCropConfirm = async (croppedFile: File, previewUrl: string) => {
    try {
      setIsCropModalOpen(false);
      setIsUpdating(true);
      setUpdateMessage(null);
      setCroppedPreview(previewUrl);
      setPreviousContactImageState(null); // Clear previous state since crop was confirmed

      // Upload image first
      const uploadResult = await uploadImage(
        croppedFile,
        "aces-awards/profiles",
      );
      const profilePictureUrl = uploadResult.url;

      // Update local state
      setLocalUser((prev) => ({ ...prev, profilePicture: profilePictureUrl }));

      // Update via API
      await authService.updateProfile({
        profilePicture: profilePictureUrl,
      });

      // Update Redux store
      updateReduxUser({ profilePicture: profilePictureUrl });

      // Update data state
      setData((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          profilePicture: profilePictureUrl,
        } as NonNullable<PdfData["user"]>,
      }));

      setUpdateMessage({
        type: "success",
        text: "Profile image updated successfully!",
      });
      toast.success("Profile image updated successfully!");
    } catch (error) {
      setUpdateMessage({
        type: "error",
        text: "Failed to update profile image",
      });
      toast.error("Failed to update profile image");
      // Revert local state on error
      setLocalUser((prev) => ({
        ...prev,
        profilePicture: data.user?.profilePicture || "",
      }));
      setCroppedPreview("");
    } finally {
      setIsUpdating(false);
      setCropImageSrc("");
    }
  };

  const handleProfileImageRemove = async () => {
    try {
      setIsUpdating(true);
      setUpdateMessage(null);

      // Set to empty string to show upload interface, but send default avatar to API
      const defaultImage = "/default-avatar.jpg";

      // Update local state with empty string to show upload interface
      setLocalUser((prev) => ({ ...prev, profilePicture: "" }));
      setCroppedPreview("");

      // Update via API with default avatar
      await authService.updateProfile({
        profilePicture: defaultImage,
      });

      // Update Redux store with default avatar
      updateReduxUser({ profilePicture: defaultImage });

      // Update data state with default avatar (for PDF display)
      setData((prev) => ({
        ...prev,
        user: { ...prev.user, profilePicture: defaultImage } as NonNullable<
          PdfData["user"]
        >,
      }));

      setUpdateMessage({
        type: "success",
        text: "Profile image removed successfully!",
      });
      toast.success("Profile image removed successfully!");
    } catch (error) {
      setUpdateMessage({
        type: "error",
        text: "Failed to remove profile image",
      });
      toast.error("Failed to remove profile image");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveUserInfo = async () => {
    try {
      // Validate phone number before saving
      if (!validatePhoneNumber(localUser.phone || "")) {
        toast.error("Please fix the phone number error before saving");
        return;
      }

      setIsUpdating(true);
      setUpdateMessage(null);

      // Update via API
      await authService.updateProfile({
        name: localUser.name,
        phone: localUser.phone,
      });

      // Update Redux store
      updateReduxUser({
        name: localUser.name,
        phone: localUser.phone,
      });

      // Update data state
      setData((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name: localUser.name,
          phone: localUser.phone,
        } as NonNullable<PdfData["user"]>,
      }));

      setUpdateMessage({
        type: "success",
        text: "Contact information updated successfully!",
      });
      toast.success("Contact information updated successfully!");
    } catch (error) {
      setUpdateMessage({
        type: "error",
        text: "Failed to update contact information",
      });
      toast.error("Failed to update contact information");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page {pageNumber}: Contact
        </h3>

        {updateMessage && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm ${updateMessage.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}
          >
            {updateMessage.text}
          </div>
        )}

        <div className="space-y-4">
          {/* Profile Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Profile Image
            </label>
            <FileUpload
              ref={personImageFileUploadRef}
              currentPreview={
                localUser.profilePicture &&
                localUser.profilePicture !== "/default-avatar.jpg"
                  ? localUser.profilePicture
                  : undefined
              }
              forcePreview={croppedPreview || undefined}
              onFileSelect={handleProfileImageUpload}
              onRemove={handleProfileImageRemove}
              accept="image/*"
              label="Upload Profile Image"
            />
            <p className="text-xs text-slate-500 mt-1">
              Recommended: Square image, at least 400x400px
            </p>
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Name
            </label>
            <input
              type="text"
              value={localUser.name || ""}
              onChange={handleUserFieldChange("name")}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your name"
            />
          </div>

          {/* Phone Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={localUser.phone || ""}
              onChange={handleUserFieldChange("phone")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                phoneError ? "border-red-500" : "border-slate-300"
              }`}
              placeholder="+1234567890"
            />
            {phoneError && (
              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                <i className="fa-solid fa-circle-exclamation"></i>
                {phoneError}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Format: +[country code][number] (e.g., +1234567890 or +44 20 1234
              5678)
            </p>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveUserInfo}
            disabled={isUpdating || !!phoneError}
            className="w-full px-4 py-2 bg-teal-600  text-white rounded-lg hover:bg-teal-700  disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? "Updating..." : "Save Contact Information"}
          </button>

          <p className="text-xs text-slate-500 mt-2">
            This information will be displayed on the contact page of all PDF
            reports.
          </p>
        </div>
      </div>

      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <Comp
            data={data}
            pageNumber={pageNumber.toString().padStart(2, "0")}
          />
        </PdfPreviewFrame>
      </div>

      <ImageCropModal
        isOpen={isCropModalOpen}
        imageSrc={cropImageSrc}
        onCancel={handleCropCancel}
        onConfirm={handleCropConfirm}
        title="Adjust Profile Image"
        cropShape="square"
      />
    </div>
  );
};

// Template-specific editing interfaces
const EnterpriseEditingInterface = ({
  data,
  setData,
  handleInputChange,
  handleFileUpload,
  handleFileRemove,
  onRefine,
  validationErrors = {},
  personImageFileUploadRef,
  logoGrayBackground,
  setLogoGrayBackground,
}: EditingInterfaceProps) => (
  <>
    {/* Page 1: Cover */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 1: Cover</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
            Basics
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Year (e.g. 2025) <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.year}
              onChange={handleInputChange("year")}
              onWheel={(e) => e.target.blur()} // Prevent scroll from changing value when focused
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.year ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.year && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.year}
              </p>
            )}
          </label>

          <label className="block text-sm text-slate-600">
            Company Name <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.company}
              onChange={handleInputChange("company")}
              placeholder="Enter company name"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.company ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.company && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.company}
              </p>
            )}
          </label>
          <div className="pt-2 border-t border-slate-100 mt-2">
            <FileUpload
              label="Company Logo"
              onFileSelect={handleFileUpload("logoUrl")}
              onRemove={handleFileRemove("logoUrl")}
              currentPreview={data.logoUrl}
            />
            {validationErrors.logoUrl && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.logoUrl}
              </p>
            )}

            {/* Gray Background Toggle */}
            {data.logoUrl && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Gray Background
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Add a gray background to your company logo
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={logoGrayBackground}
                      onChange={(e) =>
                        setLogoGrayBackground?.(e.target.checked)
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage1Cover data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 2 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 2: Official Statement</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
            Details
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Award Title <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.awardTitle}
              onChange={handleInputChange("awardTitle")}
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardTitle ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.awardTitle && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.awardTitle}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Award Year <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.awardYear}
              onChange={handleInputChange("awardYear")}
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardYear ? "border-red-500" : "border-slate-200"}`}
            />
          </label>
          <AIInput
            label="Official Statement Body"
            value={data.officialStatementBody || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                officialStatementBody: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "officialStatementBody",
                data.officialStatementBody || "",
              )
            }
            isTextArea
            rows={8}
            placeholder="This content will be generated by AI based on the winner's interview transcript..."
          />

          <PastRecipientsDropdownEditor
            data={data}
            setData={setData}
            field="pastRecipients"
          />
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage2Header data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 3 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 3: President Message
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Message Body"
            value={data.presidentMessage || ""}
            onChange={(e) =>
              setData((prev) => ({ ...prev, presidentMessage: e.target.value }))
            }
            onRefine={() =>
              onRefine("presidentMessage", data.presidentMessage || "")
            }
            isTextArea
            rows={12}
            placeholder="This content will be generated by AI based on the winner's interview transcript..."
          />
          <div className="flex items-center gap-2 mb-1 justify-end">
            {(() => {
              const currentWordCount = data.presidentMessage
                ? data.presidentMessage
                    .trim()
                    .split(/\s+/)
                    .filter((w) => w.length > 0).length
                : 0;
              const targetWordCount = 113;

              // Only show word count if it's not perfect (113 words)
              if (currentWordCount !== targetWordCount) {
                return (
                  <>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                      Target: 113 words
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        currentWordCount > targetWordCount
                          ? "text-red-600 bg-red-50"
                          : "text-gray-600 bg-gray-50"
                      }`}
                    >
                      Current: {currentWordCount} words
                    </span>
                  </>
                );
              }
              // Don't show anything when word count is perfect
              return null;
            })()}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage3Intro data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 4 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 4: Highlights
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Main Feature Title"
            value={data.pageFourFeatureTitle || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureTitle: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureTitle", data.pageFourFeatureTitle || "")
            }
            className="text-xs"
          />
          <AIInput
            label="Main Feature Text"
            value={data.pageFourFeatureText || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureText: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureText", data.pageFourFeatureText || "")
            }
            isTextArea
            rows={3}
            className="text-xs"
          />

          <div className="border-t pt-4 mt-2">
            <h4 className="text-sm font-semibold mb-2">
              Highlights Cards
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
                  AI Generated
                </span>
              </div>
            </h4>
            {(data.pageFourHighlights || []).map((highlight, index) => (
              <div
                key={index}
                className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200"
              >
                <AIInput
                  label={`Title ${index + 1}`}
                  value={highlight.title}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      title: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].title`,
                      highlight.title,
                    )
                  }
                  className="text-xs mb-2"
                />
                <AIInput
                  label={`Text ${index + 1}`}
                  value={highlight.text}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      text: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].text`,
                      highlight.text,
                    )
                  }
                  isTextArea
                  rows={3}
                  className="text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage4Highlights data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 5 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 5: Executive Summary
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Summary Text"
            value={data.pageFiveExecutiveSummary || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFiveExecutiveSummary: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "pageFiveExecutiveSummary",
                data.pageFiveExecutiveSummary || "",
              )
            }
            isTextArea
            rows={10}
            placeholder="Executive summary will be generated by AI based on the winner's achievements and interview..."
          />
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage5Bars data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 6 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 6: Core Parameters (1-4)
        </h3>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
              AI Generated
            </span>
          </div>
        </div>
        <div className="space-y-4">
          {(data.pageSixParams || []).map((param, index) => (
            <div key={index} className="border-b pb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500">
                  Parameter {index + 1}
                </span>
                <select
                  value={param.color || "green"}
                  onChange={(e) => {
                    const newParams = [...(data.pageSixParams || [])];
                    newParams[index] = {
                      ...param,
                      color: e.target.value as EvaluationParam["color"],
                    };
                    setData((prev) => ({ ...prev, pageSixParams: newParams }));
                  }}
                  className="text-xs border-slate-300 rounded-md py-1 px-2"
                >
                  <option value="green">Green Bar</option>
                  <option value="gold">Gold Bar</option>
                  <option value="yellow">Yellow Bar</option>
                  <option value="gray">Gray Bar</option>
                </select>
              </div>
              <AIInput
                label="Title"
                value={param.title || ""}
                onChange={(e) => {
                  const newParams = [...(data.pageSixParams || [])];
                  newParams[index] = { ...param, title: e.target.value };
                  setData((prev) => ({ ...prev, pageSixParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSixParams[${index}].title`, param.title || "")
                }
                className="text-xs mb-2"
              />
              <AIInput
                label="Text"
                value={param.text || ""}
                onChange={(e) => {
                  const newParams = [...(data.pageSixParams || [])];
                  newParams[index] = { ...param, text: e.target.value };
                  setData((prev) => ({ ...prev, pageSixParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSixParams[${index}].text`, param.text || "")
                }
                isTextArea
                rows={3}
                className="text-xs"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage6Parameters data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 7 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 7: Core Parameters (5-8)
        </h3>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
              AI Generated
            </span>
          </div>
        </div>
        <div className="space-y-4">
          {(data.pageSevenParams || []).map((param, index) => (
            <div
              key={index}
              className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500">
                  Parameter {index + 1}
                </span>
                <select
                  value={param.color}
                  onChange={(e) => {
                    const newParams = [...(data.pageSevenParams || [])];
                    newParams[index] = {
                      ...newParams[index],
                      color: e.target.value as
                        | "green"
                        | "gold"
                        | "yellow"
                        | "gray",
                    };
                    setData((prev) => ({
                      ...prev,
                      pageSevenParams: newParams,
                    }));
                  }}
                  className="text-xs border-slate-300 rounded-md py-1 px-2"
                >
                  <option value="green">Green Bar</option>
                  <option value="gold">Gold Bar</option>
                  <option value="yellow">Yellow Bar</option>
                  <option value="gray">Gray Bar</option>
                </select>
              </div>
              <AIInput
                label="Title"
                value={param.title}
                onChange={(e) => {
                  const newParams = [...(data.pageSevenParams || [])];
                  newParams[index] = {
                    ...newParams[index],
                    title: e.target.value,
                  };
                  setData((prev) => ({ ...prev, pageSevenParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSevenParams[${index}].title`, param.title)
                }
                className="text-xs mb-2"
              />
              <AIInput
                label="Text"
                value={param.text}
                onChange={(e) => {
                  const newParams = [...(data.pageSevenParams || [])];
                  newParams[index] = {
                    ...newParams[index],
                    text: e.target.value,
                  };
                  setData((prev) => ({ ...prev, pageSevenParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSevenParams[${index}].text`, param.text)
                }
                isTextArea
                rows={3}
                className="text-xs"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <EnterprisePage7Parameters data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Remaining Pages (8-17) - Display only */}
    {[
      { id: 8, Comp: EnterprisePage8Join, name: "Page 8: ACES Circle" },
      {
        id: 9,
        Comp: EnterprisePage9Placeholder,
        name: "Page 9: Defining Moments",
      },
      { id: 10, Comp: EnterprisePage10, name: "Page 10: Two Days of Impact" },
      { id: 11, Comp: EnterprisePage11, name: "Page 11: Impressions" },
      { id: 12, Comp: EnterprisePage12, name: "Page 12: Expectation" },
      { id: 13, Comp: EnterprisePage13, name: "Page 13: Recognition" },
      { id: 14, Comp: EnterprisePage14, name: "Page 14: Council" },
      { id: 15, Comp: EnterprisePage15, name: "Page 15: Footer Only" },
      { id: 16, Comp: EnterprisePage16, name: "Page 16: Footer Only" },
    ].map(({ id, Comp, name }) => (
      <div
        key={id}
        className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start"
      >
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
            {name}
          </h3>
          <p className="text-slate-500 italic text-sm">
            This page has no specific editable parameters.
          </p>
        </div>
        <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
          <PdfPreviewFrame>
            <Comp data={data} />
          </PdfPreviewFrame>
        </div>
      </div>
    ))}

    {/* Page 17: Contact - Editable */}
    <Page17ContactEditor
      data={data}
      setData={setData}
      Comp={EnterprisePage17}
      personImageFileUploadRef={personImageFileUploadRef}
    />
  </>
);

const NonWinnerEditingInterface = ({
  data,
  setData,
  handleInputChange,
  handleFileUpload,
  handleFileRemove,
  onRefine,
  validationErrors = {},
  personImageFileUploadRef,
}: EditingInterfaceProps) => {
  const ensurePageTwoSections = (sections?: PdfData["pageTwoSections"]) =>
    Array.from({ length: 3 }, (_, index) => ({
      heading: sections?.[index]?.heading || "",
      subheading: sections?.[index]?.subheading || "",
      text: sections?.[index]?.text || "",
    }));

  const pageTwoSections = ensurePageTwoSections(data.pageTwoSections);
  const sectionOne = pageTwoSections[0];
  const sectionThree = pageTwoSections[2];

  const handleSectionChange =
    (sectionIndex: number, field: "heading" | "subheading" | "text") =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setData((prev) => {
        const updatedSections = ensurePageTwoSections(prev.pageTwoSections);
        updatedSections[sectionIndex] = {
          ...updatedSections[sectionIndex],
          [field]: value,
        };
        return { ...prev, pageTwoSections: updatedSections };
      });
    };

  const evaluationSummaryListItems = data.evaluationSummaryListItems || [];

  const handleEvaluationListChange =
    (index: number) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setData((prev) => {
        const nextItems = [...(prev.evaluationSummaryListItems || [])];
        nextItems[index] = value;
        return { ...prev, evaluationSummaryListItems: nextItems };
      });
    };

  const handleAddEvaluationListItem = () => {
    setData((prev) => {
      const existing = prev.evaluationSummaryListItems || [];
      return { ...prev, evaluationSummaryListItems: [...existing, ""] };
    });
  };

  const handleRemoveEvaluationListItem = (index: number) => {
    setData((prev) => {
      const existing = [...(prev.evaluationSummaryListItems || [])];
      if (existing.length <= 1) {
        return { ...prev, evaluationSummaryListItems: [] };
      }
      existing.splice(index, 1);
      return { ...prev, evaluationSummaryListItems: existing };
    });
  };

  return (
    <>
      {/* Non-Winner Cover */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
            <span>Page 1: Cover</span>
            <span className="text-xs font-normal text-slate-400 bg-purple-100 px-2 py-1 rounded">
              Certificate
            </span>
          </h3>
          <div className="space-y-4">
            <label className="block text-sm text-slate-600">
              Year <span className="text-red-500">*</span>
              <input
                type="number"
                value={data.year}
                onChange={handleInputChange("year")}
                onWheel={(e) => e.target.blur()} // Prevent scroll from changing value when focused
                min="1900"
                max={new Date().getFullYear()}
                pattern="\d{4}"
                title="Please enter a 4-digit year"
                required
                className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.year ? "border-red-500" : "border-slate-200"}`}
              />
              {validationErrors.year && (
                <p className="text-red-500 text-xs mt-1">
                  {validationErrors.year}
                </p>
              )}
            </label>

            <label className="block text-sm text-slate-600">
              Nominee Name <span className="text-red-500">*</span>
              <input
                type="text"
                value={data.name || ""}
                onChange={handleInputChange("name")}
                required
                className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.name ? "border-red-500" : "border-slate-200"}`}
              />
              {validationErrors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {validationErrors.name}
                </p>
              )}
            </label>
            <label className="block text-sm text-slate-600">
              Report Date (required)
              <input
                type="date"
                value={data.currentDate ? data.currentDate.split("T")[0] : ""}
                onChange={(e) => {
                  const dateValue = e.target.value;
                  if (dateValue) {
                    // Convert YYYY-MM-DD to ISO string
                    const isoDate = new Date(
                      dateValue + "T00:00:00.000Z",
                    ).toISOString();
                    setData((prev) => ({ ...prev, currentDate: isoDate }));
                  }
                }}
                required
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
          </div>
        </div>
        <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
          <PdfPreviewFrame>
            <NonWinnerCover data={data} />
          </PdfPreviewFrame>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
            <span>Page 2: Nominee Profile</span>
            <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
              Content
            </span>
          </h3>

          {/* <div className="border-t border-slate-100 pt-4 mt-4 space-y-4">
            <AIInput
              label="Page 2 Title"
              value={data.pageTwoTitle || ''}
              onChange={handleInputChange('pageTwoTitle')}
              onRefine={() => onRefine('pageTwoTitle', data.pageTwoTitle || '')}
              placeholder="THE ACES AWARDS 2025"
              className="text-sm"
            />

            <div className="bg-slate-50 p-3 rounded-md border border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Section 1</p>
              <AIInput
                label="Section 1 Heading"
                value={sectionOne.heading}
                onChange={handleSectionChange(0, 'heading')}
                onRefine={() => onRefine('pageTwoSections[0].heading', sectionOne.heading)}
                placeholder="Headline 1"
                className="text-sm"
              />
              <AIInput
                label="Section 1 Secondary Heading"
                value={sectionOne.subheading}
                onChange={handleSectionChange(0, 'subheading')}
                onRefine={() => onRefine('pageTwoSections[0].subheading', sectionOne.subheading)}
                placeholder="Optional supporting headline"
                className="text-sm"
              />
              <AIInput
                label="Section 1 Paragraph"
                value={sectionOne.text}
                onChange={handleSectionChange(0, 'text')}
                onRefine={() => onRefine('pageTwoSections[0].text', sectionOne.text)}
                placeholder="Add descriptive paragraph..."
                isTextArea
                rows={5}
                className="text-sm"
              />
              <p className="text-xs text-slate-500">Line breaks entered here will appear as separate paragraphs on the PDF.</p>
            </div>

            <div className="bg-slate-50 p-3 rounded-md border border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Section 3</p>
              <AIInput
                label="Section 3 Heading"
                value={sectionThree.heading}
                onChange={handleSectionChange(2, 'heading')}
                onRefine={() => onRefine('pageTwoSections[2].heading', sectionThree.heading)}
                placeholder="Headline 3"
                className="text-sm"
              />
              <AIInput
                label="Section 3 Paragraph"
                value={sectionThree.text}
                onChange={handleSectionChange(2, 'text')}
                onRefine={() => onRefine('pageTwoSections[2].text', sectionThree.text)}
                placeholder="Add descriptive paragraph..."
                isTextArea
                rows={4}
                className="text-sm"
              />
            </div>
          </div> */}
        </div>
        <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
          <PdfPreviewFrame>
            <NonWinnerPage2 data={data} />
          </PdfPreviewFrame>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
            <span>Page 3: Evaluation Summary</span>
            <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
              Review
            </span>
          </h3>

          <div className="space-y-4">
            <AIInput
              label="Category Applied"
              value={
                data.evaluationCategoryApplied || data.categoryApplied || ""
              }
              onChange={handleInputChange("evaluationCategoryApplied")}
              onRefine={() =>
                onRefine(
                  "evaluationCategoryApplied",
                  data.evaluationCategoryApplied || "",
                )
              }
              placeholder="e.g. Young Leaders"
              className="text-sm"
            />

            {/* <AIInput
              label="Intro Heading"
              value={data.evaluationSummaryIntroHeading || ''}
              onChange={handleInputChange('evaluationSummaryIntroHeading')}
              onRefine={() => onRefine('evaluationSummaryIntroHeading', data.evaluationSummaryIntroHeading || '')}
              placeholder="Nominee Overview"
              className="text-sm"
            /> */}
            <AIInput
              label="Executive Summary"
              value={data.evaluationSummaryIntroText || ""}
              onChange={handleInputChange("evaluationSummaryIntroText")}
              onRefine={() =>
                onRefine(
                  "evaluationSummaryIntroText",
                  data.evaluationSummaryIntroText || "",
                )
              }
              placeholder="Provide a concise overview of the nominee's profile and strengths..."
              isTextArea
              rows={4}
              className="text-sm"
            />

            <div className="border-t border-slate-100 pt-4 mt-4 space-y-3">
              <h4 className="text-sm font-semibold text-slate-800">
                Commendation Points
              </h4>
              {/* <AIInput
                label="Highlights Heading"
                value={data.evaluationSummaryListHeading || ''}
                onChange={handleInputChange('evaluationSummaryListHeading')}
                onRefine={() => onRefine('evaluationSummaryListHeading', data.evaluationSummaryListHeading || '')}
                placeholder="Evaluation Highlights"
                className="text-sm"
              /> */}

              <div className="space-y-3">
                {evaluationSummaryListItems.map((item, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <AIInput
                        label={`Bullet Point ${index + 1}`}
                        value={item}
                        onChange={handleEvaluationListChange(index)}
                        onRefine={() =>
                          onRefine(`evaluationSummaryListItems[${index}]`, item)
                        }
                        placeholder={`Point ${index + 1}`}
                        className="mb-0"
                      />
                    </div>
                    {/* <button
                      type="button"
                      onClick={() => handleRemoveEvaluationListItem(index)}
                      className="text-xs text-red-500 px-2 py-1 border border-red-200 rounded hover:bg-red-50 mt-8"
                    >
                      Remove
                    </button> */}
                  </div>
                ))}
              </div>

              {/* <button
                type="button"
                onClick={handleAddEvaluationListItem}
                className="text-xs text-teal-600 hover:text-teal-700 font-medium"
              >
                + Add Point
              </button> */}
            </div>

            {/* <AIInput
              label="Mid Section Heading"
              value={data.evaluationSummaryMidHeading || ''}
              onChange={handleInputChange('evaluationSummaryMidHeading')}
              onRefine={() => onRefine('evaluationSummaryMidHeading', data.evaluationSummaryMidHeading || '')}
              placeholder="Development Priorities"
              className="text-sm"
            /> */}
            <AIInput
              label="Recommendations"
              value={data.evaluationSummaryMidText || ""}
              onChange={handleInputChange("evaluationSummaryMidText")}
              onRefine={() =>
                onRefine(
                  "evaluationSummaryMidText",
                  data.evaluationSummaryMidText || "",
                )
              }
              isTextArea
              rows={4}
              placeholder="Summarize growth areas or competencies to reinforce..."
              className="text-sm"
            />

            {/* <AIInput
              label="Final Section Heading"
              value={data.evaluationSummaryFinalHeading || ''}
              onChange={handleInputChange('evaluationSummaryFinalHeading')}
              onRefine={() => onRefine('evaluationSummaryFinalHeading', data.evaluationSummaryFinalHeading || '')}
              placeholder="Future Engagement"
              className="text-sm"
            /> */}
            <AIInput
              label="Review Outcome"
              value={data.evaluationSummaryFinalText || ""}
              onChange={handleInputChange("evaluationSummaryFinalText")}
              onRefine={() =>
                onRefine(
                  "evaluationSummaryFinalText",
                  data.evaluationSummaryFinalText || "",
                )
              }
              isTextArea
              rows={4}
              placeholder="Outline recommended next steps and suggested participation opportunities..."
              className="text-sm"
            />
          </div>
        </div>
        <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
          <PdfPreviewFrame>
            <NonWinnerPage3 data={data} />
          </PdfPreviewFrame>
        </div>
      </div>

      {[
        { id: 14, name: "Page 4: ACES Council", Comp: NonWinnerPage4 },
        { id: 15, name: "Page 5: Footer", Comp: NonWinnerPage5 },
        { id: 16, name: "Page 6: Footer", Comp: NonWinnerPage6 },
      ].map(({ id, name, Comp }) => (
        <div
          key={id}
          className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start"
        >
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
              <span>{name}</span>
              <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
                Display Only
              </span>
            </h3>
            <p className="text-sm text-slate-500 italic">
              This page has no editable parameters.
            </p>
          </div>
          <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
            <PdfPreviewFrame>
              <Comp data={data} />
            </PdfPreviewFrame>
          </div>
        </div>
      ))}

      {/* Page 7: Contact - Editable */}
      <Page17ContactEditor
        data={data}
        setData={setData}
        Comp={NonWinnerPage7}
        personImageFileUploadRef={personImageFileUploadRef}
      />
    </>
  );
};

const SustainabilityEditingInterface = ({
  data,
  setData,
  handleInputChange,
  handleFileUpload,
  handleFileRemove,
  onRefine,
  validationErrors = {},
  personImageFileUploadRef,
  logoGrayBackground,
  setLogoGrayBackground,
}: EditingInterfaceProps) => (
  <>
    {/* Page 1: Cover */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 1: Sustainability Cover</span>
          <span className="text-xs font-normal text-slate-400 bg-green-100 px-2 py-1 rounded">
            Environmental
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Year (e.g. 2025) <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.year}
              onChange={handleInputChange("year")}
              onWheel={(e) => e.target.blur()} // Prevent scroll from changing value when focused
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.year ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.year && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.year}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Company Name <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.company}
              onChange={handleInputChange("company")}
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.company ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.company && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.company}
              </p>
            )}
          </label>
          <div className="pt-2">
            <FileUpload
              label="Company Logo"
              onFileSelect={handleFileUpload("logoUrl")}
              onRemove={handleFileRemove("logoUrl")}
              currentPreview={data.logoUrl}
            />
            {validationErrors.logoUrl && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.logoUrl}
              </p>
            )}

            {/* Gray Background Toggle */}
            {data.logoUrl && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Gray Background
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Add a gray background to your company logo
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={logoGrayBackground}
                      onChange={(e) =>
                        setLogoGrayBackground?.(e.target.checked)
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <SusPage1Cover data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 2 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 2: Official Statement</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
            Details
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Award Title <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.awardTitle}
              onChange={handleInputChange("awardTitle")}
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardTitle ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.awardTitle && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.awardTitle}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Award Year <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.awardYear}
              onChange={handleInputChange("awardYear")}
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardYear ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.awardYear && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.awardYear}
              </p>
            )}
          </label>
          <AIInput
            label="Official Statement Body"
            value={data.sustainabilityOfficialStatement || ""}
            onChange={(e) =>
              setData((prev: PdfData) => ({
                ...prev,
                sustainabilityOfficialStatement: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "sustainabilityOfficialStatement",
                data.sustainabilityOfficialStatement || "",
              )
            }
            isTextArea
            rows={8}
            placeholder="Enter official statement..."
          />

          <PastRecipientsDropdownEditor
            data={data}
            setData={setData}
            field="sustainabilityPastRecipients"
          />
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <SusPage2Header data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 3 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 3: President Message
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Message Body"
            value={data.presidentMessage || ""}
            onChange={(e) =>
              setData((prev) => ({ ...prev, presidentMessage: e.target.value }))
            }
            onRefine={() =>
              onRefine("presidentMessage", data.presidentMessage || "")
            }
            isTextArea
            rows={12}
            placeholder="This content will be generated by AI based on the winner's interview transcript..."
          />
          <div className="flex items-center gap-2 mb-1 justify-end">
            {(() => {
              const currentWordCount = data.presidentMessage
                ? data.presidentMessage
                    .trim()
                    .split(/\s+/)
                    .filter((w) => w.length > 0).length
                : 0;
              const targetWordCount = 113;

              // Only show word count if it's not perfect (113 words)
              if (currentWordCount !== targetWordCount) {
                return (
                  <>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                      Target: 113 words
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        currentWordCount > targetWordCount
                          ? "text-red-600 bg-red-50"
                          : "text-gray-600 bg-gray-50"
                      }`}
                    >
                      Current: {currentWordCount} words
                    </span>
                  </>
                );
              }
              // Don't show anything when word count is perfect
              return null;
            })()}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <SusPage3Intro data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 4 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 4: Highlights
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Main Feature Title"
            value={data.pageFourFeatureTitle || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureTitle: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureTitle", data.pageFourFeatureTitle || "")
            }
            className="text-xs"
          />
          <AIInput
            label="Main Feature Text"
            value={data.pageFourFeatureText || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureText: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureText", data.pageFourFeatureText || "")
            }
            isTextArea
            rows={3}
            className="text-xs"
          />

          <div className="border-t pt-4 mt-2">
            <h4 className="text-sm font-semibold mb-2">
              Highlights Cards
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
                  AI Generated
                </span>
              </div>
            </h4>
            {(data.pageFourHighlights || []).map((highlight, index) => (
              <div
                key={index}
                className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200"
              >
                <AIInput
                  label={`Title ${index + 1}`}
                  value={highlight.title}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      title: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].title`,
                      highlight.title,
                    )
                  }
                  className="text-xs mb-2"
                />
                <AIInput
                  label={`Text ${index + 1}`}
                  value={highlight.text}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      text: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].text`,
                      highlight.text,
                    )
                  }
                  isTextArea
                  rows={3}
                  className="text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <SusPage4Highlights data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 5: Evaluation Overview */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 5: Evaluation Overview
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Executive Summary Title"
            value={data.pageFiveExecutiveSummaryTitle || ""}
            onChange={(e) =>
              setData((prev: PdfData) => ({
                ...prev,
                pageFiveExecutiveSummaryTitle: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "pageFiveExecutiveSummaryTitle",
                data.pageFiveExecutiveSummaryTitle || "",
              )
            }
            placeholder="EXECUTIVE SUMMARY"
          />
          <AIInput
            label="Executive Summary Description"
            value={data.pageFiveExecutiveSummary || ""}
            onChange={(e) =>
              setData((prev: PdfData) => ({
                ...prev,
                pageFiveExecutiveSummary: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "pageFiveExecutiveSummary",
                data.pageFiveExecutiveSummary || "",
              )
            }
            placeholder="Executive summary description..."
            isTextArea
            rows={10}
          />

          <div className="border-t border-slate-100 pt-4 mt-4 mb-4">
            <h4 className="text-sm font-semibold text-slate-800 mb-3">
              Static Content
            </h4>
            <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
              <p className="text-xs text-slate-500 italic">
                The Metrics Boxes section for this template contains static
                legend content and is not editable.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <SusPage5Bars data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Dynamic Core Parameters Pages */}
    {(() => {
      const allParams = buildSustainabilityPageSixParams(
        data.pageSixParams,
        data.pageSevenParams,
      );
      const total = allParams.length;

      // Calculate pages based on pagination logic
      let pages: { start: number; end: number; pageNum: number }[] = [];

      if (total <= 6) {
        pages = [{ start: 0, end: total, pageNum: 6 }];
      } else if (total === 8) {
        pages = [
          { start: 0, end: 4, pageNum: 6 },
          { start: 4, end: 8, pageNum: 7 },
        ];
      } else {
        // >8: max 5 per page
        let currentPage = 6;
        for (let i = 0; i < total; i += 5) {
          pages.push({
            start: i,
            end: Math.min(i + 5, total),
            pageNum: currentPage++,
          });
        }
      }

      return pages.map((page, pageIndex) => {
        const pageParams = allParams.slice(page.start, page.end);
        const paramCount = page.end - page.start;

        return (
          <div
            key={pageIndex}
            className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start"
          >
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
                Page {page.pageNum}: Core Parameters ({page.start + 1}-
                {page.end})
              </h3>
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                    <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
                    AI Generated
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                {pageParams.map((param, localIndex) => {
                  const globalIndex = page.start + localIndex;
                  return (
                    <div key={globalIndex} className="border-b pb-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold text-slate-500">
                          Parameter {globalIndex + 1}
                        </span>
                        <select
                          value={param.color || "green"}
                          onChange={(e) => {
                            const newParams = [...allParams];
                            newParams[globalIndex] = {
                              ...param,
                              color: e.target.value as EvaluationParam["color"],
                            };
                            setData((prev) => ({
                              ...prev,
                              pageSixParams: newParams,
                              pageSevenParams: [],
                            }));
                          }}
                          className="text-xs border-slate-300 rounded-md py-1 px-2"
                        >
                          <option value="green">Green Bar</option>
                          <option value="gold">Gold Bar</option>
                          <option value="yellow">Yellow Bar</option>
                          <option value="gray">Gray Bar</option>
                        </select>
                      </div>
                      <AIInput
                        label="Title"
                        value={param.title || ""}
                        onChange={(e) => {
                          const newParams = [...allParams];
                          newParams[globalIndex] = {
                            ...param,
                            title: e.target.value,
                          };
                          setData((prev) => ({
                            ...prev,
                            pageSixParams: newParams,
                            pageSevenParams: [],
                          }));
                        }}
                        onRefine={() =>
                          onRefine(
                            `pageSixParams[${globalIndex}].title`,
                            param.title || "",
                          )
                        }
                        className="text-xs mb-2"
                      />
                      <AIInput
                        label="Text"
                        value={param.text || ""}
                        onChange={(e) => {
                          const newParams = [...allParams];
                          newParams[globalIndex] = {
                            ...param,
                            text: e.target.value,
                          };
                          setData((prev) => ({
                            ...prev,
                            pageSixParams: newParams,
                            pageSevenParams: [],
                          }));
                        }}
                        onRefine={() =>
                          onRefine(
                            `pageSixParams[${globalIndex}].text`,
                            param.text || "",
                          )
                        }
                        isTextArea
                        rows={3}
                        className="text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
              <PdfPreviewFrame>
                <section className="sus-pdf-page sus-pageSix">
                  <div className="sus-pageSixBody">
                    <div className="sus-pageFiveTitle">
                      <span className="sus-pageFiveTitleAccent">CORE</span>
                      <span className="sus-pageFiveTitleMain">PARAMETERS</span>
                    </div>
                    <div className="sus-pageFiveSectionTitle">
                      {data.awardTitle}
                    </div>
                    <div className="sus-pageSixParameters">
                      {pageParams.map((param, idx) => (
                        <div className="sus-pageSixParameter" key={idx}>
                          <div
                            className={`sus-pageSixParameterBar ${
                              param.color === "gold"
                                ? "sus-pageSixParameterBarGold"
                                : param.color === "yellow"
                                  ? "sus-pageSixParameterBarYellow"
                                  : param.color === "gray"
                                    ? "sus-pageSixParameterBarGray"
                                    : "sus-pageSixParameterBarGreen"
                            }`}
                          />
                          <div className="sus-pageSixParameterContent">
                            <div className="sus-pageSixParameterTitle">
                              {param.title}
                            </div>
                            <div className="sus-pageSixParameterText">
                              {param.text}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <footer className="sus-pageFooter">
                    <div className="sus-pageFooterLeft">
                      {data.logoUrl && <img src={data.logoUrl} alt="Logo" />}
                    </div>
                    <div className="sus-pageFooterRight">
                      <div className="sus-pageFooterBrand">
                        <div className="sus-pageFooterBrandName">
                          ACES AWARDS
                        </div>
                        <div className="sus-pageFooterBrandTagline">
                          ASIA CORPORATE EXCELLENCE &amp; SUSTAINABILITY AWARDS
                        </div>
                      </div>
                      <div className="sus-pageFooterDivider" />
                      <div className="sus-pageFooterPage">
                        <span className="sus-pageFooterPageLabel">page</span>
                        <span className="sus-pageFooterPageNumber">
                          {page.pageNum.toString().padStart(2, "0")}
                        </span>
                      </div>
                    </div>
                  </footer>
                </section>
              </PdfPreviewFrame>
            </div>
          </div>
        );
      });
    })()}

    {/* Remaining Pages - Display only (page numbers adjust based on parameter pages) */}
    {(() => {
      const allParams = buildSustainabilityPageSixParams(
        data.pageSixParams,
        data.pageSevenParams,
      );
      const total = allParams.length;

      // Calculate how many parameter pages were created
      let parameterPageCount = 1;
      if (total <= 6) {
        parameterPageCount = 1;
      } else if (total === 8) {
        parameterPageCount = 2;
      } else {
        parameterPageCount = Math.ceil(total / 5);
      }

      // Starting page number for remaining pages (after parameter pages)
      const startingPageNum = 6 + parameterPageCount;

      const remainingPages = [
        { Comp: SusPage8Join, baseName: "ACES Circle" },
        { Comp: SusPage9Placeholder, baseName: "Defining Moments" },
        { Comp: SusPage10, baseName: "Two Days of Impact" },
        { Comp: SusPage11, baseName: "Impressions" },
        { Comp: SusPage12, baseName: "Expectation" },
        { Comp: SusPage13, baseName: "Recognition" },
        { Comp: SusPage14, baseName: "Council" },
        { Comp: SusPage15, baseName: "Footer Only" },
        { Comp: SusPage16, baseName: "Footer Only" },
      ];

      return remainingPages.map(({ Comp, baseName }, index) => {
        const pageNum = startingPageNum + index;
        const pageNumStr = pageNum.toString().padStart(2, "0");
        return (
          <div
            key={index}
            className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start"
          >
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
                Page {pageNum}: {baseName}
              </h3>
              <p className="text-slate-500 italic text-sm">
                This page has no specific editable parameters.
              </p>
            </div>
            <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
              <PdfPreviewFrame>
                <Comp data={data} pageNumber={pageNumStr} />
              </PdfPreviewFrame>
            </div>
          </div>
        );
      });
    })()}
    {/* Contact Page - Editable */}
    {(() => {
      const allParams = buildSustainabilityPageSixParams(
        data.pageSixParams,
        data.pageSevenParams,
      );
      const total = allParams.length;
      let parameterPageCount = 1;
      if (total <= 6) {
        parameterPageCount = 1;
      } else if (total === 8) {
        parameterPageCount = 2;
      } else {
        parameterPageCount = Math.ceil(total / 5);
      }
      const contactPageNum = 6 + parameterPageCount + 9; // 9 remaining pages before contact

      return (
        <Page17ContactEditor
          data={data}
          setData={setData}
          Comp={SusPage17}
          pageNumber={contactPageNum}
          personImageFileUploadRef={personImageFileUploadRef}
        />
      );
    })()}

    {/* Note about sustainability template */}
    {/* <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-8">
      <div className="flex items-start gap-3">
        <i className="fa-solid fa-leaf text-green-600 mt-1"></i>
        <div>
          <h4 className="font-semibold text-green-900 mb-2">Sustainability Template Structure</h4>
          <p className="text-green-800 text-sm mb-3">
            The Sustainability template now follows the full Leadership structure with environmental focus.
          </p>
        </div>
      </div>
    </div> */}
  </>
);

const LeadershipEditingInterface = ({
  data,
  setData,
  handleInputChange,
  handleFileUpload,
  handleFileRemove,
  onRefine,
  profileImageReadyForBackground = false,
  profileImageHasTransparency = false,
  profileImageManualBackgroundEnabled = false,
  profileImageBackgroundColor = PROFILE_IMAGE_BG_WHITE,
  profileImageProcessing = false,
  onProfileImageBackgroundChange,
  onToggleProfileManualBackground,
  validationErrors = {},
  personImageFileUploadRef,
  logoGrayBackground,
  setLogoGrayBackground,
}: EditingInterfaceProps) => (
  <>
    {/* Page 1: Cover */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 1: Cover</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
            Basics
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Year (e.g. 2026) <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.year}
              onChange={handleInputChange("year")}
              onWheel={(e) => e.target.blur()} // Prevent scroll from changing value when focused
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.year ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.year && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.year}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Winner Name <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.name}
              onChange={handleInputChange("name")}
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.name ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.name && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.name}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Job Title
            <input
              type="text"
              value={data.title}
              onChange={handleInputChange("title")}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm text-slate-600">
            Company Name
            <input
              type="text"
              value={data.company}
              onChange={handleInputChange("company")}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <div className="pt-2 border-t border-slate-100 mt-2">
            <FileUpload
              ref={personImageFileUploadRef}
              label="Person Image"
              onFileSelect={handleFileUpload("personImageUrl")}
              onRemove={handleFileRemove("personImageUrl")}
              currentPreview={data.personImageUrl}
            />
            {profileImageReadyForBackground && (
              <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-700 mb-2">
                  {profileImageHasTransparency
                    ? "Transparent background detected. Choose background color for final image."
                    : "No transparency detected. If this is a cutout image, enable manual background mode."}
                </p>
                {!profileImageHasTransparency && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 mb-2">
                    <input
                      type="checkbox"
                      checked={profileImageManualBackgroundEnabled}
                      onChange={(event) =>
                        onToggleProfileManualBackground?.(event.target.checked)
                      }
                      disabled={profileImageProcessing}
                      className="h-3.5 w-3.5 rounded border-slate-300"
                    />
                    Apply background anyway
                  </label>
                )}
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() =>
                      onProfileImageBackgroundChange?.(PROFILE_IMAGE_BG_WHITE)
                    }
                    disabled={
                      profileImageProcessing ||
                      (!profileImageHasTransparency &&
                        !profileImageManualBackgroundEnabled)
                    }
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                      profileImageBackgroundColor.toLowerCase() ===
                      PROFILE_IMAGE_BG_WHITE
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                  >
                    White (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onProfileImageBackgroundChange?.(PROFILE_IMAGE_BG_BLACK)
                    }
                    disabled={
                      profileImageProcessing ||
                      (!profileImageHasTransparency &&
                        !profileImageManualBackgroundEnabled)
                    }
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                      profileImageBackgroundColor.toLowerCase() ===
                      PROFILE_IMAGE_BG_BLACK
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                  >
                    Black
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <label
                    className="text-xs text-slate-600"
                    htmlFor="lead-profile-bg-color"
                  >
                    Custom
                  </label>
                  <input
                    id="lead-profile-bg-color"
                    type="color"
                    value={profileImageBackgroundColor}
                    onChange={(event) =>
                      onProfileImageBackgroundChange?.(event.target.value)
                    }
                    disabled={
                      profileImageProcessing ||
                      (!profileImageHasTransparency &&
                        !profileImageManualBackgroundEnabled)
                    }
                    className="h-8 w-10 rounded border border-slate-300 bg-white p-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                  {profileImageProcessing && (
                    <span className="text-xs text-slate-500">
                      Processing...
                    </span>
                  )}
                </div>
              </div>
            )}
            {validationErrors.personImageUrl && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.personImageUrl}
              </p>
            )}
          </div>
          <div className="pt-2">
            <FileUpload
              label="Company Logo"
              onFileSelect={handleFileUpload("logoUrl")}
              onRemove={handleFileRemove("logoUrl")}
              currentPreview={data.logoUrl}
            />

            {/* Gray Background Toggle */}
            {data.logoUrl && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Gray Background
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Add a gray background to your company logo
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={logoGrayBackground}
                      onChange={(e) =>
                        setLogoGrayBackground?.(e.target.checked)
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage1Cover data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 2 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2 flex items-center justify-between">
          <span>Page 2: Official Statement</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">
            Details
          </span>
        </h3>
        <div className="space-y-4">
          <label className="block text-sm text-slate-600">
            Award Title <span className="text-red-500">*</span>
            <input
              type="text"
              value={data.awardTitle}
              onChange={handleInputChange("awardTitle")}
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardTitle ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.awardTitle && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.awardTitle}
              </p>
            )}
          </label>
          <label className="block text-sm text-slate-600">
            Award Year <span className="text-red-500">*</span>
            <input
              type="number"
              value={data.awardYear}
              onChange={handleInputChange("awardYear")}
              min="1900"
              max={new Date().getFullYear()}
              pattern="\d{4}"
              title="Please enter a 4-digit year"
              required
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${validationErrors.awardYear ? "border-red-500" : "border-slate-200"}`}
            />
            {validationErrors.awardYear && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.awardYear}
              </p>
            )}
          </label>
          <AIInput
            label="Official Statement Body"
            value={data.officialStatementBody || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                officialStatementBody: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "officialStatementBody",
                data.officialStatementBody || "",
              )
            }
            isTextArea
            rows={8}
            placeholder="This content will be generated by AI based on the winner's interview transcript..."
          />

          <PastRecipientsDropdownEditor
            data={data}
            setData={setData}
            field="pastRecipients"
          />
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage2Header data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 3 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 3: President Message
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Message Body"
            value={data.presidentMessage || ""}
            onChange={(e) =>
              setData((prev) => ({ ...prev, presidentMessage: e.target.value }))
            }
            onRefine={() =>
              onRefine("presidentMessage", data.presidentMessage || "")
            }
            isTextArea
            rows={12}
            placeholder="This content will be generated by AI based on the winner's interview transcript..."
          />
          <div className="flex items-center gap-2 mb-1 justify-end">
            {(() => {
              const currentWordCount = data.presidentMessage
                ? data.presidentMessage
                    .trim()
                    .split(/\s+/)
                    .filter((w) => w.length > 0).length
                : 0;
              const targetWordCount = 113;

              // Only show word count if it's not perfect (113 words)
              if (currentWordCount !== targetWordCount) {
                return (
                  <>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                      Target: 113 words
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        currentWordCount > targetWordCount
                          ? "text-red-600 bg-red-50"
                          : "text-gray-600 bg-gray-50"
                      }`}
                    >
                      Current: {currentWordCount} words
                    </span>
                  </>
                );
              }
              // Don't show anything when word count is perfect
              return null;
            })()}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage3Intro data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 4 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 4: Highlights
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Main Feature Title"
            value={data.pageFourFeatureTitle || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureTitle: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureTitle", data.pageFourFeatureTitle || "")
            }
            className="text-xs"
          />
          <AIInput
            label="Main Feature Text"
            value={data.pageFourFeatureText || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFourFeatureText: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine("pageFourFeatureText", data.pageFourFeatureText || "")
            }
            isTextArea
            rows={3}
            className="text-xs"
          />

          <div className="border-t pt-4 mt-2">
            <h4 className="text-sm font-semibold mb-2">
              Highlights Cards
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
                  AI Generated
                </span>
              </div>
            </h4>
            {(data.pageFourHighlights || []).map((highlight, index) => (
              <div
                key={index}
                className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200"
              >
                <AIInput
                  label={`Title ${index + 1}`}
                  value={highlight.title}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      title: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].title`,
                      highlight.title,
                    )
                  }
                  className="text-xs mb-2"
                />
                <AIInput
                  label={`Text ${index + 1}`}
                  value={highlight.text}
                  onChange={(e) => {
                    const newHighlights = [...(data.pageFourHighlights || [])];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      text: e.target.value,
                    };
                    setData((prev) => ({
                      ...prev,
                      pageFourHighlights: newHighlights,
                    }));
                  }}
                  onRefine={() =>
                    onRefine(
                      `pageFourHighlights[${index}].text`,
                      highlight.text,
                    )
                  }
                  isTextArea
                  rows={3}
                  className="text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage4Highlights data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 5 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 5: Executive Summary
        </h3>
        <div className="space-y-4">
          <AIInput
            label="Summary Text"
            value={data.pageFiveExecutiveSummary || ""}
            onChange={(e) =>
              setData((prev) => ({
                ...prev,
                pageFiveExecutiveSummary: e.target.value,
              }))
            }
            onRefine={() =>
              onRefine(
                "pageFiveExecutiveSummary",
                data.pageFiveExecutiveSummary || "",
              )
            }
            isTextArea
            rows={10}
            placeholder="Executive summary will be generated by AI based on the winner's achievements and interview..."
          />
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage5Bars data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 6 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 6: Core Parameters (1-4)
        </h3>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
              AI Generated
            </span>
          </div>
        </div>
        <div className="space-y-4">
          {(data.pageSixParams || []).map((param, index) => (
            <div key={index} className="border-b pb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500">
                  Parameter {index + 1}
                </span>
                <select
                  value={param.color || "green"}
                  onChange={(e) => {
                    const newParams = [...(data.pageSixParams || [])];
                    newParams[index] = {
                      ...param,
                      color: e.target.value as EvaluationParam["color"],
                    };
                    setData((prev) => ({ ...prev, pageSixParams: newParams }));
                  }}
                  className="text-xs border-slate-300 rounded-md py-1 px-2"
                >
                  <option value="green">Green Bar</option>
                  <option value="gold">Gold Bar</option>
                  <option value="yellow">Yellow Bar</option>
                  <option value="gray">Gray Bar</option>
                </select>
              </div>
              <AIInput
                label="Title"
                value={param.title || ""}
                onChange={(e) => {
                  const newParams = [...(data.pageSixParams || [])];
                  newParams[index] = { ...param, title: e.target.value };
                  setData((prev) => ({ ...prev, pageSixParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSixParams[${index}].title`, param.title || "")
                }
                className="text-xs mb-2"
              />
              <AIInput
                label="Text"
                value={param.text || ""}
                onChange={(e) => {
                  const newParams = [...(data.pageSixParams || [])];
                  newParams[index] = { ...param, text: e.target.value };
                  setData((prev) => ({ ...prev, pageSixParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSixParams[${index}].text`, param.text || "")
                }
                isTextArea
                rows={3}
                className="text-xs"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage6Parameters data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Page 7 */}
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
          Page 7: Core Parameters (5-8)
        </h3>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <i className="fa-solid fa-magic-wand-sparkles mr-1"></i>
              AI Generated
            </span>
          </div>
        </div>
        <div className="space-y-4">
          {(data.pageSevenParams || []).map((param, index) => (
            <div
              key={index}
              className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500">
                  Parameter {index + 1}
                </span>
                <select
                  value={param.color}
                  onChange={(e) => {
                    const newParams = [...(data.pageSevenParams || [])];
                    newParams[index] = {
                      ...newParams[index],
                      color: e.target.value as
                        | "green"
                        | "gold"
                        | "yellow"
                        | "gray",
                    };
                    setData((prev) => ({
                      ...prev,
                      pageSevenParams: newParams,
                    }));
                  }}
                  className="text-xs border-slate-300 rounded-md py-1 px-2"
                >
                  <option value="green">Green Bar</option>
                  <option value="gold">Gold Bar</option>
                  <option value="yellow">Yellow Bar</option>
                  <option value="gray">Gray Bar</option>
                </select>
              </div>
              <AIInput
                label="Title"
                value={param.title}
                onChange={(e) => {
                  const newParams = [...(data.pageSevenParams || [])];
                  newParams[index] = {
                    ...newParams[index],
                    title: e.target.value,
                  };
                  setData((prev) => ({ ...prev, pageSevenParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSevenParams[${index}].title`, param.title)
                }
                className="text-xs mb-2"
              />
              <AIInput
                label="Text"
                value={param.text}
                onChange={(e) => {
                  const newParams = [...(data.pageSevenParams || [])];
                  newParams[index] = {
                    ...newParams[index],
                    text: e.target.value,
                  };
                  setData((prev) => ({ ...prev, pageSevenParams: newParams }));
                }}
                onRefine={() =>
                  onRefine(`pageSevenParams[${index}].text`, param.text)
                }
                isTextArea
                rows={3}
                className="text-xs"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
        <PdfPreviewFrame>
          <LeadershipPage7Parameters data={data} />
        </PdfPreviewFrame>
      </div>
    </div>

    {/* Remaining Pages (8-17) - Display only */}
    {[
      { id: 8, Comp: LeadershipPage8Join, name: "Page 8: ACES Circle" },
      {
        id: 9,
        Comp: LeadershipPage9Placeholder,
        name: "Page 9: Defining Moments",
      },
      { id: 10, Comp: LeadershipPage10, name: "Page 10: Two Days of Impact" },
      { id: 11, Comp: LeadershipPage11, name: "Page 11: Impressions" },
      { id: 12, Comp: LeadershipPage12, name: "Page 12: Expectation" },
      { id: 13, Comp: LeadershipPage13, name: "Page 13: Recognition" },
      { id: 14, Comp: LeadershipPage14, name: "Page 14: Council" },
      { id: 15, Comp: LeadershipPage15, name: "Page 15: Footer Only" },
      { id: 16, Comp: LeadershipPage16, name: "Page 16: Footer Only" },
    ].map(({ id, Comp, name }) => (
      <div
        key={id}
        className="grid grid-cols-1 lg:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start"
      >
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm xl:sticky xl:top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">
            {name}
          </h3>
          <p className="text-slate-500 italic text-sm">
            This page has no specific editable parameters.
          </p>
        </div>
        <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-hidden">
          <PdfPreviewFrame>
            <Comp data={data} />
          </PdfPreviewFrame>
        </div>
      </div>
    ))}

    {/* Page 17: Contact - Editable */}
    <Page17ContactEditor
      data={data}
      setData={setData}
      Comp={LeadershipPage17}
      personImageFileUploadRef={personImageFileUploadRef}
    />
  </>
);

export default PDFCreate;
