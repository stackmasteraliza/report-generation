import { forwardRef } from "react";
import LeadershipTemplate from "./components/templates/LeadershipTemplate";
import EnterpriseTemplate from "./components/templates/EnterpriseTemplate";
import SustainabilityTemplate from "./components/templates/SustainabilityTemplate";
import NonWinnerTemplate from "./components/templates/NonWinnerTemplate";
import "./pdf.css";

export type EvaluationParam = {
  title: string;
  text: string;
  color: "green" | "gold" | "gray" | "dark-green" | "yellow";
};

export type PdfData = {
  name: string;
  title: string;
  company: string;
  logoUrl: string;
  personImageUrl: string;
  coverImageUrl: string;
  year: string;
  currentDate?: string;
  awardTitle: string;
  awardYear: string;
  categoryShort?: string;
  officialStatementBody?: string;
  presidentMessage?: string;
  pastRecipients?: Array<{ year: string; entries: string[] }>;
  pageFourHighlights?: Array<{ title: string; text: string }>;
  pageFourFeatureTitle?: string;
  pageFourFeatureText?: string;
  pageFiveExecutiveSummary?: string;
  pageFiveExecutiveSummaryTitle?: string;
  // Page 5 New Content
  pageFiveMethodologyTitle?: string;
  pageFiveMethodologyText?: string;
  pageTwoEvaluationOverviewTitle?: string;
  pageFiveCriteriaTitle?: string;
  pageFiveCriteriaText?: string;
  pageTwoEvaluationOverviewText?: string;
  pageTwoTitle?: string;
  pageTwoSections?: Array<{
    heading: string;
    subheading?: string;
    text: string;
  }>;
  evaluationCategoryApplied?: string;
  categoryApplied?: string;
  evaluationSummaryIntroHeading?: string;
  evaluationSummaryIntroText?: string;
  evaluationSummaryListHeading?: string;
  evaluationSummaryListItems?: string[];
  evaluationSummaryMidHeading?: string;
  evaluationSummaryMidText?: string;
  evaluationSummaryFinalHeading?: string;
  evaluationSummaryFinalText?: string;
  pageFiveMetrics?: Array<{ title: string; text: string }>;
  pageSixParams?: EvaluationParam[];
  pageSevenParams?: EvaluationParam[];
  sustainabilityOfficialStatement?: string;
  sustainabilityPastRecipients?: Array<{ year: string; entries: string[] }>;
  templateType?: string;
  // Template-specific fields
  enterpriseMetrics?: {
    revenue?: string;
    employees?: string;
    marketShare?: string;
    growth?: string;
  };
  corporateImpact?: string;
  teamAchievements?: Array<{ department: string; achievement: string }>;
  sustainabilityMetrics?: {
    carbonReduction?: string;
    energySavings?: string;
    wasteReduction?: string;
    waterConservation?: string;
  };
  environmentalImpact?: string;
  greenInitiatives?: Array<{ initiative: string; impact: string }>;
  participationSummary?: string;
  recognitionLevel?: string;
  feedbackSummary?: string;
  // User data for Page17 contact section
  user?: {
    name: string;
    email: string;
    phone: string;
    profilePicture: string;
  };
  logoGrayBackground?: boolean;
};

type PdfDocumentProps = {
  data: PdfData;
};

// Export individual page component for backward compatibility
export {
  Page1Cover,
  Page2Header,
  Page3Intro,
  Page4Highlights,
  Page5Bars,
  Page6Parameters,
  Page7Parameters,
  Page8Join,
  Page9Placeholder,
  Page10,
  Page11,
  Page12,
  Page13,
  Page14,
  Page15,
  Page16,
  Page17,
} from "./components/templates/LeadershipTemplate";
export {
  EnterprisePage5Bars,
  EnterprisePage6Parameters,
  EnterprisePage7Parameters,
} from "./components/templates/EnterpriseTemplate";

const PdfDocument = forwardRef<HTMLDivElement, PdfDocumentProps>(
  function PdfDocument({ data }, ref) {
    const templateType = data.templateType || "LEADERSHIP";

    switch (templateType) {
      case "ENTERPRISE":
        return <EnterpriseTemplate ref={ref} data={data} />;
      case "SUSTAINABILITY":
        return <SustainabilityTemplate ref={ref} data={data} />;
      case "NON_WINNER":
        return <NonWinnerTemplate ref={ref} data={data} />;
      case "LEADERSHIP":
      default:
        return <LeadershipTemplate ref={ref} data={data} />;
    }
  },
);

export default PdfDocument;
