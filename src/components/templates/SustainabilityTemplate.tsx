import { forwardRef } from "react";
import "../../sustainability.css";
import type { PdfData } from "../../PdfDocument";
import { formatEnumLabel } from "../../utils/textFormat";
import { trimPastRecipientGroups } from "../../utils/pastRecipients";

type SustainabilityTemplateProps = {
  data: PdfData;
};

// Internal Footer Component for Sustainability with prefixed classes
const SustainabilityFooter = ({
  data,
  pageNumber,
  hideLogo = false,
  style,
}: {
  data: PdfData;
  pageNumber: string;
  hideLogo?: boolean;
  style?: React.CSSProperties;
}) => (
  <footer className="sus-pageFooter" style={style}>
    <div className="sus-pageFooterLeft">
      {!hideLogo &&
        (data.logoUrl ? (
          <img
            src={data.logoUrl}
            alt={`${data.company} logo`}
            className={
              data.logoGrayBackground === false ? "no-gray-bg" : "gray-bg"
            }
            data-debug={`logoGrayBackground: ${data.logoGrayBackground}`}
          />
        ) : (
          <div className="sus-pageFooterLeftPlaceholder">Company Logo</div>
        ))}
    </div>

    <div className="sus-pageFooterRight">
      <div className="sus-pageFooterBrand">
        <div className="sus-pageFooterBrandName">ACES AWARDS</div>
        <div className="sus-pageFooterBrandTagline">
          ASIA CORPORATE EXCELLENCE &amp; SUSTAINABILITY AWARDS
        </div>
      </div>
      <div className="sus-pageFooterDivider" aria-hidden="true" />
      <div className="sus-pageFooterPage">
        <span className="sus-pageFooterPageLabel">page</span>
        <span className="sus-pageFooterPageNumber">{pageNumber}</span>
      </div>
    </div>
  </footer>
);

export const Page1Cover = ({ data }: { data: PdfData }) => (
  <section
    className="sus-pdf-page sus-cover"
    style={{ backgroundImage: `url(${data.coverImageUrl})` }}
  >
    <div className="sus-coverYear">
      <span>{data.year.slice(0, 2)}</span>
      <span>{data.year.slice(2)}</span>
    </div>

    <div className="sus-coverFooter">
      <div className="sus-coverFooterLeft">
        {data.logoUrl ? (
          <div className="sus-coverLogo">
            <img src={data.logoUrl} alt={`${data.name} logo`} />
          </div>
        ) : (
          <div className="sus-coverLogo sus-coverLogoPlaceholder" />
        )}
      </div>
      <div className="sus-coverFooterRight">
        <div className="sus-coverInfo">
          <div className="sus-coverName">{data.company}</div>
        </div>
      </div>
    </div>
  </section>
);

const buildAwardTitleLines = (title: string) => {
  const normalizedTitle = formatEnumLabel(title);
  const words = normalizedTitle.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  if (words.length <= 3) return [normalizedTitle];
  const first = words.slice(0, 2).join(" ");
  const second = words.slice(2, 4).join(" ");
  const third = words.slice(4).join(" ");
  return [first, second, third].filter(Boolean);
};

export const Page2Header = ({ data }: { data: PdfData }) => {
  const titleLines = buildAwardTitleLines(data.awardTitle || "");
  const formattedAwardTitle = formatEnumLabel(data.awardTitle);
  const finalPastRecipients = trimPastRecipientGroups(
    data.sustainabilityPastRecipients,
  );

  // Use categoryShort for badge if available, otherwise use awardTitle lines
  const badgeLines = data.categoryShort
    ? data.categoryShort.split("\n").filter((line) => line.trim())
    : titleLines;

  return (
    <section className="sus-pdf-page sus-pageTwo">
      <div className="sus-pageTwoHeader">
        <div className="sus-pageTwoLeft">
          <div className="sus-pageTwoCongrats">CONGRATULATIONS</div>
          <div className="sus-pageTwoName">{data.name}</div>
          <div className="sus-pageTwoSubtitle">
            for winning {formattedAwardTitle}, ACES Awards {data.awardYear}
          </div>
        </div>
        <div className="sus-pageTwoBadge">
          <img src="/badge.png" alt="Award badge" />
          <div className="sus-pageTwoBadgeText">
            {badgeLines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </div>
          <div className="sus-pageTwoBadgeYear">{data.awardYear}</div>
        </div>
      </div>

      <div className="sus-pageTwoContent">
        <div className="sus-pageTwoColumn">
          <div className="sus-pageTwoSectionTitle">
            OFFICIAL STATEMENT
            <br />
            FROM THE ACES COUNCIL
          </div>
          <div className="sus-pageTwoBodyText">
            {data.sustainabilityOfficialStatement}
          </div>
        </div>

        <div className="sus-pageTwoColumn">
          <div className="sus-pageTwoSectionTitle">
            PAST RECIPIENTS IN THIS
            <br />
            CATEGORY
          </div>
          <div className="sus-pageTwoRecipients">
            {finalPastRecipients.length > 0 &&
              finalPastRecipients.map((group, i) => (
                <div key={i}>
                  <div className="sus-pageTwoRecipientYear">{group.year}</div>
                  {group.entries.map((entry, j) => (
                    <div key={j} className="sus-pageTwoRecipientEntry">
                      {entry}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="sus-pageTwoCeremony">
        <img src="/ceremony.png" alt="Award Ceremony" />
      </div>

      <SustainabilityFooter data={data} pageNumber="02" hideLogo />
    </section>
  );
};

export const Page3Intro = ({ data }: { data: PdfData }) => (
  <section
    className="sus-pdf-page sus-pageThree"
    style={{ backgroundImage: "url(/page3bg.png)" }}
  >
    <div className="sus-pageThreeTopRow">
      <div className="sus-pageThreeTopBlock" aria-hidden="true" />
    </div>
    <div className="sus-pageThreeBody">
      <div className="sus-pageThreeTitle">
        <span className="sus-pageThreeTitleAccent">MESSAGE</span>
        <span className="sus-pageThreeTitleMain">FROM PRESIDENT</span>
      </div>

      <div className="sus-pageThreeLeadBlock">
        <span className="sus-pageThreeLeadBar" aria-hidden="true" />
        <div className="sus-pageThreeLeadContent">
          <div className="sus-pageThreeLeadTitle">
            SETTING THE BENCHMARK FOR ENDURING IMPACT
          </div>
          <p className="sus-pageThreeLeadText">
            At the ACES Awards 2026, we recognise leaders and organisations who
            have moved beyond ambition to deliver measurable impact. This year ’
            s theme, Setting the Benchmark for Enduring Impact, reflects the
            rising expectations across Asia, where performance must be
            sustainable, governance transparent and growth anchored in long term
            value creation. Our 2026 winners embody this standard. They lead
            with discipline, innovation and accountability, demonstrating that
            enduring leadership is defined not only by vision, but by measurable
            and lasting contribution.
          </p>
        </div>
      </div>

      <div className="sus-pageThreeQuoteBlock">
        <div className="sus-pageThreeQuoteHeader">
          <span className="sus-pageThreeQuoteMark">"</span>
          <span className="sus-pageThreeQuoteLine" aria-hidden="true" />
        </div>
        <div className="sus-pageThreeQuoteText">
          {data.presidentMessage && <p>{data.presidentMessage}</p>}
        </div>
        <div className="sus-pageThreeSignature">
          <div className="sus-pageThreeSignerTitle">President, ACES Awards</div>
          <div className="sus-pageThreeSigner">Dr. Shanggari Balakrishnan</div>
        </div>
      </div>
    </div>

    <SustainabilityFooter data={data} pageNumber="03" />
  </section>
);

export const Page4Highlights = ({ data }: { data: PdfData }) => (
  <section className="sus-pdf-page sus-pageFour">
    <div className="sus-pageFourHeader">
      <div className="sus-pageFourHeaderTitle">
        <span className="sus-pageFourHeaderAccent">ACHIEVEMENT</span>
        <span className="sus-pageFourHeaderMain">HIGHLIGHTS</span>
      </div>
      <span className="sus-pageFourHeaderBlock" aria-hidden="true" />
    </div>

    <div className="sus-pageFourTop">
      <div className="sus-pageFourImageWrap">
        <img src="/pg4LImage.png" alt="Achievement highlight" />
      </div>
      <div className="sus-pageFourFeature">
        <div className="sus-pageFourFeatureTitle">
          {data.pageFourFeatureTitle}
        </div>
        <span className="sus-pageFourFeatureRule" aria-hidden="true" />
        <p className="sus-pageFourFeatureText">{data.pageFourFeatureText}</p>
      </div>
    </div>

    <div className="sus-pageFourGrid">
      {data.pageFourHighlights &&
        data.pageFourHighlights.map((highlight, index) => (
          <div key={index} className="sus-pageFourCard">
            <div className="sus-pageFourCardGoldBox" aria-hidden="true" />
            <div className="sus-pageFourCardContent">
              <div className="sus-pageFourCardTitle">{highlight.title}</div>
              <p className="sus-pageFourCardText">{highlight.text}</p>
            </div>
          </div>
        ))}
    </div>

    <SustainabilityFooter data={data} pageNumber="04" />
  </section>
);

export const Page5Bars = ({ data }: { data: PdfData }) => (
  <section className="sus-pdf-page sus-pageFive sus-pageSix-executive">
    <div className="sus-pageFiveBar sus-pageFiveBarLeft" aria-hidden="true" />
    <div className="sus-pageFiveBar sus-pageFiveBarRight" aria-hidden="true" />
    <div className="sus-pageFiveBody">
      <div className="sus-pageFiveTitle">
        <span className="sus-pageFiveTitleAccent">EVALUATION</span>
        <span className="sus-pageFiveTitleMain">OVERVIEW</span>
      </div>

      <div className="sus-pageFiveSectionTitle">
        {data.pageFiveExecutiveSummaryTitle || "EXECUTIVE SUMMARY"}
      </div>
      <div className="sus-pageFiveParagraphs">
        {data.pageFiveExecutiveSummary &&
          data.pageFiveExecutiveSummary
            .split("\n")
            .map((line, i) =>
              line.trim() ? (
                <p key={i}>{line}</p>
              ) : (
                <div
                  key={i}
                  className="sus-pageFiveParagraphBreak"
                  aria-hidden="true"
                />
              ),
            )}
      </div>

      <div className="sus-pageFiveSectionTitle">
        LEGEND FOR EVALUATION PARAMETERS
      </div>
      <div className="sus-pageFiveLegend">
        <div className="sus-pageFiveLegendRow">
          <div className="sus-pageFiveLegendLabel sus-pageFiveLegendLabelGreen">
            EXEMPLARY
          </div>
          <div className="sus-pageFiveLegendText">
            At this level, there is an exceptional demonstration of proficiency
            and expertise, consistently surpassing expectations. Actions and
            decisions set a benchmark for others, reflecting a profound
            understanding of the industry and a proactive approach to addressing
            challenges and capitalizing on opportunities.
          </div>
        </div>
        <div className="sus-pageFiveLegendRow">
          <div className="sus-pageFiveLegendLabel sus-pageFiveLegendLabelGold">
            PROFICIENT
          </div>
          <div className="sus-pageFiveLegendText">
            At this level, there is notable competence and effectiveness.
            Standard performance criteria are not only met but often exceeded,
            with sound judgment and the ability to drive positive outcomes.
            Contributions are of significant value to the organization.
          </div>
        </div>
        <div className="sus-pageFiveLegendRow">
          <div className="sus-pageFiveLegendLabel sus-pageFiveLegendLabelAmber">
            DEVELOPING
          </div>
          <div className="sus-pageFiveLegendText">
            At this level, there is an ongoing development of skills and
            accumulation of experience. Performance may exhibit variability, and
            in some instances, there may be insufficient data to comprehensively
            assess the impact. Continuous improvement and learning are strongly
            encouraged to achieve higher levels of proficiency.
          </div>
        </div>
        <div className="sus-pageFiveLegendRow">
          <div className="sus-pageFiveLegendLabel sus-pageFiveLegendLabelGray">
            NOT
            <br />
            APPLICABLE
          </div>
          <div className="sus-pageFiveLegendText">
            The particular parameter or subject is not material to the
            organisation.
          </div>
        </div>
      </div>
    </div>
    <SustainabilityFooter data={data} pageNumber="05" />
  </section>
);

// ============================================================================
// DYNAMIC PARAMETER PAGINATION SYSTEM
// ============================================================================
// This section implements automatic pagination for core parameters based on count:
// - ≤6 params: Single page
// - 8 params: Split evenly (4+4)
// - >8 params: Max 5 per page, auto-create additional pages
// See DYNAMIC_PAGINATION_GUIDE.md for full documentation
// ============================================================================

// Helper function to split parameters based on pagination rules
const splitParametersForPages = (parameters: any[]) => {
  const total = parameters.length;

  if (total === 0) return [];
  if (total <= 6) return [parameters];
  if (total === 8) return [parameters.slice(0, 4), parameters.slice(4, 8)];

  // For > 8 parameters: max 5 per page
  const pages: any[][] = [];
  for (let i = 0; i < total; i += 5) {
    pages.push(parameters.slice(i, i + 5));
  }
  return pages;
};

// Dynamic Parameter Page Component
const ParameterPage = ({
  data,
  parameters,
  pageNumber,
}: {
  data: PdfData;
  parameters: any[];
  pageNumber: string;
}) => {
  const formattedAwardTitle = formatEnumLabel(data.awardTitle);
  const barClassByColor: Record<string, string> = {
    green: "sus-pageSixParameterBarGreen",
    "dark-green": "sus-pageSixParameterBarGreen",
    gold: "sus-pageSixParameterBarGold",
    yellow: "sus-pageSixParameterBarYellow",
    gray: "sus-pageSixParameterBarGray",
  };

  return (
    <section className="sus-pdf-page sus-pageSix">
      <div className="sus-pageSixBody">
        <div className="sus-pageFiveTitle">
          <span className="sus-pageFiveTitleAccent">CORE</span>
          <span className="sus-pageFiveTitleMain">PARAMETERS</span>
        </div>
        <div className="sus-pageFiveSectionTitle">{formattedAwardTitle}</div>

        <div className="sus-pageSixParameters">
          {parameters.map((param, index) => (
            <div className="sus-pageSixParameter" key={index}>
              <div
                className={`sus-pageSixParameterBar ${barClassByColor[String(param.color || "green")] || "sus-pageSixParameterBarGreen"}`}
                aria-hidden="true"
              />
              <div className="sus-pageSixParameterContent">
                <div className="sus-pageSixParameterTitle">{param.title}</div>
                <div className="sus-pageSixParameterText">{param.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <SustainabilityFooter data={data} pageNumber={pageNumber} />
    </section>
  );
};

// Dynamic Parameters Component - renders all parameter pages
export const DynamicParameterPages = ({ data }: { data: PdfData }) => {
  // Combine all parameters from both page six and seven
  const allParameters = [
    ...(data.pageSixParams || []),
    ...(data.pageSevenParams || []),
  ];

  // Split parameters according to pagination rules
  const parameterPages = splitParametersForPages(allParameters);

  // If no parameters, don't render anything
  if (parameterPages.length === 0) {
    return null;
  }

  // Render dynamic pages starting from page 06
  return (
    <>
      {parameterPages.map((pageParams, index) => {
        const pageNumber = (6 + index).toString().padStart(2, "0");
        return (
          <ParameterPage
            key={`param-page-${index}`}
            data={data}
            parameters={pageParams}
            pageNumber={pageNumber}
          />
        );
      })}
    </>
  );
};

export const Page8Join = ({
  data,
  pageNumber = "08",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section
    className="sus-pdf-page sus-pageEight"
    style={{ backgroundImage: "url(/pg8bg.png)" }}
  >
    <div className="sus-pageEightBody">
      <div className="sus-pageEightHeader">
        <div className="sus-pageEightIntro">
          <div className="sus-pageEightTitle">
            <span className="sus-pageEightTitleAccent">JOIN THE EXCLUSIVE</span>
            <span className="sus-pageEightTitleMain">ACES CIRCLE</span>
          </div>
          <div className="sus-pageEightDescription">
            Being part of the ACES Circle, now with over{" "}
            <span className="sus-pageEightHighlight">626 elite members</span>,
            means joining an influential Asia network dedicated to driving
            change, fostering innovation, and gaining visibility for your
            achievements.
          </div>
        </div>

        <div className="sus-pageEightStatWrap">
          <div
            className="sus-pageEightStatCard"
            aria-label="ACES Circle members"
          >
            <div className="sus-pageEightStatNumber">626</div>
            <div className="sus-pageEightStatLabel">MEMBERS</div>
            <div className="sus-pageEightStatSub">as of 2025</div>
            <div className="sus-pageEightStatRule" aria-hidden="true" />
          </div>
          <div className="sus-pageEightStatBar" aria-hidden="true" />
        </div>
      </div>

      <div className="sus-pageEightValueRow">
        <div className="sus-pageEightAccentBlock" aria-hidden="true" />
        <div className="sus-pageEightValueCards">
          <div className="sus-pageEightValueCard sus-pageEightValueCardGold">
            <div className="sus-pageEightValueTitle">BOOST</div>
            <div className="sus-pageEightValueText">
              brand value, employee appeal, and investor confidence
            </div>
          </div>
          <div className="sus-pageEightValueCard sus-pageEightValueCardBlack">
            <div className="sus-pageEightValueTitle sus-pageEightValueTitleGold">
              GAIN
            </div>
            <div className="sus-pageEightValueText sus-pageEightValueTextGold">
              visibility through powerful media comms solutions
            </div>
          </div>
          <div className="sus-pageEightValueCard sus-pageEightValueCardGold">
            <div className="sus-pageEightValueTitle">EXPAND</div>
            <div className="sus-pageEightValueText">
              your professional network with elite ACES Circle
            </div>
          </div>
          <div className="sus-pageEightValueCard sus-pageEightValueCardBlack">
            <div className="sus-pageEightValueTitle sus-pageEightValueTitleGold">
              LEARN
            </div>
            <div className="sus-pageEightValueText sus-pageEightValueTextGold">
              from Asia's foremost thinkers and celebrate your success.
            </div>
          </div>
        </div>
      </div>
    </div>
    <SustainabilityFooter data={data} pageNumber={pageNumber} hideLogo />
  </section>
);

export const Page9Placeholder = ({
  data,
  pageNumber = "09",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section className="sus-pdf-page sus-pageNine">
    <div className="sus-pageNineBody">
      <div className="sus-pageNineTitle">
        <span className="sus-pageNineTitleAccent">REVISITING ACES 2025</span>
        <span className="sus-pageNineTitleMain">DEFINING MOMENTS</span>
      </div>

      <div className="sus-pageNineContent">
        <div className="sus-pageNineContentTitle">
          A Celebration of Leadership,
          <br />
          Legacy and Impact
        </div>
        <div className="sus-pageNineContentText">
          In 2025, ACES marked a defining chapter in its journey in Bali,
          Indonesia. What began as a record breaking 827 nominations from 32
          countries evolved into a rigorous process spanning more than 40
          industries and 946 hours of evaluation. From this, 381 finalists stood
          out, and 109 of Asia's most distinguished business leaders and
          corporations were ultimately honoured. ACES 2025 was not merely an
          awards programme, but a collective moment that captured the scale,
          diversity, and rising standards of excellence shaping Asia's business
          landscape.
        </div>
      </div>

      <div className="sus-pageNineRating">
        <div className="sus-pageNineRatingText">
          Every ACES journey ends with applause, but also with reflection.
          <br />
          We asked our 2025 winners to share their honest thoughts. The results
          were overwhelmingly positive, and where we fell short, we took note,
          improved, and made it right.
        </div>
        <div className="sus-pageNineRatingTitle">
          ACES 2025: HOW YOU RATED US?
        </div>
      </div>
    </div>
    <SustainabilityFooter
      data={data}
      pageNumber={pageNumber}
      hideLogo={true}
      style={{ transform: "translateY(30px)" }}
    />
  </section>
);

export const Page10 = ({
  data,
  pageNumber = "10",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section className="sus-pdf-page sus-pageTen">
    <div className="sus-pageTenHeader">
      <div className="sus-pageTenHeaderOverlay" />
      <div className="sus-pageTenHeaderContent">
        <div className="sus-pageTenTitle">
          <span className="sus-pageTenTitleAccent">TWO DAYS THAT</span>
          <span className="sus-pageTenTitleMain">DEFINED IMPACT</span>
        </div>
      </div>
    </div>
    <span
      className="sus-pageTenBlock sus-pageTenBlockGold"
      aria-hidden="true"
    />

    <div className="sus-pageTenContent">
      <div className="sus-pageTenSectionOne">
        <div className="sus-pageTenSectionOneLeft">
          <div className="sus-pageTenTextCard">
            <div className="sus-pageTenTextHeader">
              ACES Summit: Powering the Sustainability Agenda
            </div>
            <p>
              Across two days in Bali, the ACES Summit convened leaders for high
              impact conversations on sustainability value chains, responsible
              innovation, ESG integration, and future ready leadership. Through
              panels and peer exchange, delegates explored how sustainability is
              translated into strategy and execution. Engagement was strong
              throughout, with 99 percent of attendees rating their overall
              summit experience as excellent or good.
            </p>
          </div>
        </div>
        <div className="sus-pageTenSectionOneRight">
          <div className="sus-pageTenImageGrid">
            <img src="/pg10img1.jpg" alt="ACES Summit ceremony" />
          </div>
        </div>
      </div>

      <div className="sus-pageTenSectionTwo">
        <div className="sus-pageTenVoicesCard">
          <h3>Voices from Regional Leaders</h3>
          <div className="sus-pageTenVoicesContent">
            <p className="sus-pageTenVoicesContentText">
              The summit is very engaging and an appropriate platform for
              networking and showcasing best practices. The discussions on ACES
              2025 themes and sustainability were timely, practical and highly
              relevant for business leaders today.
            </p>
            <p className="sus-pageTenVoicesAuthor">
              <strong>Vera Alejandria</strong>, AVP Sustainability, Cebu
              Landmasters Inc., Philippines
            </p>

            <p className="sus-pageTenVoicesContentText">
              The summit was insightful and rich with relevant information. It
              delivered focused carbon management discussions with strong peer
              engagement and professional execution.
            </p>
            <p className="sus-pageTenVoicesAuthor">
              <strong>Maria Florentina Magistrado</strong>, Environmental
              Manager, Acciona Construction Philippines
            </p>

            <p className="sus-pageTenVoicesContentText">
              The sharing and roundtable discussions generated concrete and
              actionable solutions. The programme design delivered meaningful
              business insights while facilitating active collaboration among
              regional leaders.
            </p>
            <p className="sus-pageTenVoicesAuthor">
              <strong>Sethaphong Phadungpisuth</strong>, CEO, Gnosis Company
              Limited, Thailand
            </p>

            <p className="sus-pageTenVoicesContentText">
              The discussions were very engaging and fruitful. The curated
              interactions and breakout sessions generated relevant carbon
              management insights with meaningful networking opportunities.
            </p>
            <p className="sus-pageTenVoicesAuthor">
              <strong>Haniff Bin Mahd Aris</strong>, Manager, Corporate
              Planning, Commerce Dot Com Sdn Bhd, Malaysia
            </p>
          </div>
        </div>
      </div>

      <div className="sus-pageTenSectionThree">
        <div className="sus-pageTenSectionThreeLeft">
          <div className="sus-pageTenImageGrid2">
            <img src="/pg10img2.jpg" alt="ACES Awards ceremony" />
            <img src="/pg10img3.jpg" alt="Awards presentation" />
          </div>
        </div>
        <div className="sus-pageTenSectionThreeRight">
          <div className="sus-pageTenTextCard">
            <div className="sus-pageTenTextHeader">
              ACES Awards: Celebrating Leadership & Legacy
            </div>
            <p>
              Running across both evenings, the ACES Awards delivered a powerful
              celebration of excellence in Bali, Indonesia. Asia's most
              distinguished leaders and organisations were honoured following
              rigorous evaluation. The ceremonies marked ACES 2025 as a grand
              success and a defining benchmark for Asia's business community.
            </p>
            <a
              href="https://www.acesawards.com/official-acesawards2025"
              className="sus-pageTenButton"
            >
              Read more on ACES 2025
            </a>
          </div>
        </div>
      </div>
    </div>

    <SustainabilityFooter data={data} pageNumber={pageNumber} hideLogo={true} />
  </section>
);

export const Page11 = ({
  data,
  pageNumber = "11",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section
    className="sus-pdf-page sus-pageEleven"
    style={{ backgroundImage: "url(/pg11bg.png)" }}
  >
    <div className="sus-pageElevenBody">
      <div className="sus-pageElevenTitle">
        <span className="sus-pageElevenTitleAccent">ACES 2025 WINNERS</span>
        <span className="sus-pageElevenTitleMain">IMPRESSIONS</span>
      </div>

      <div className="sus-pageElevenSubtitle">
        What Our Winners Appreciated the Most
      </div>

      <div className="sus-pageElevenContent">
        <div className="sus-pageElevenSurveyList">
          <div className="sus-pageElevenSurveyItem">
            <div className="sus-pageElevenSurveyLabel">
              AWP Deliverables Effectiveness
            </div>
            <div className="sus-pageElevenSurveyBarContainer">
              <div className="sus-pageElevenSurveyBarBg">
                <div
                  className="sus-pageElevenSurveyBarFill sus-bar-gold"
                  style={{ width: "92%" }}
                />
              </div>
              <div className="sus-pageElevenSurveyValue">92%</div>
            </div>
          </div>

          <div className="sus-pageElevenSurveyItem">
            <div className="sus-pageElevenSurveyLabel">
              Professionalism of ACES Team
            </div>
            <div className="sus-pageElevenSurveyBarContainer">
              <div className="sus-pageElevenSurveyBarBg">
                <div
                  className="sus-pageElevenSurveyBarFill sus-bar-green"
                  style={{ width: "89%" }}
                />
              </div>
              <div className="sus-pageElevenSurveyValue">89%</div>
            </div>
          </div>

          <div className="sus-pageElevenSurveyItem">
            <div className="sus-pageElevenSurveyLabel">Host Venue Choice</div>
            <div className="sus-pageElevenSurveyBarContainer">
              <div className="sus-pageElevenSurveyBarBg">
                <div
                  className="sus-pageElevenSurveyBarFill sus-bar-yellow"
                  style={{ width: "91%" }}
                />
              </div>
              <div className="sus-pageElevenSurveyValue">91%</div>
            </div>
          </div>

          <div className="sus-pageElevenSurveyItem">
            <div className="sus-pageElevenSurveyLabel">
              Chance to Network with Peers
            </div>
            <div className="sus-pageElevenSurveyBarContainer">
              <div className="sus-pageElevenSurveyBarBg">
                <div
                  className="sus-pageElevenSurveyBarFill sus-bar-dark"
                  style={{ width: "72%" }}
                />
              </div>
              <div className="sus-pageElevenSurveyValue">72%</div>
            </div>
          </div>

          <div className="sus-pageElevenSurveyItem">
            <div className="sus-pageElevenSurveyLabel">
              Evaluation Feedback Usefulness
            </div>
            <div className="sus-pageElevenSurveyBarContainer">
              <div className="sus-pageElevenSurveyBarBg">
                <div
                  className="sus-pageElevenSurveyBarFill sus-bar-olive"
                  style={{ width: "69%" }}
                />
              </div>
              <div className="sus-pageElevenSurveyValue">69%</div>
            </div>
          </div>
        </div>

        <div className="sus-pageElevenText">
          Feedback from ACES 2025 winners reaffirmed what truly defines the ACES
          experience. The effectiveness of AWP deliverables continued to stand
          out, with 92 percent rating them highly, while 89 percent commended
          the professionalism and responsiveness of the ACES team. The choice of
          host venue in Bali was strongly appreciated, receiving a 91 percent
          positive rating, reinforcing the importance of environment in shaping
          meaningful engagement. Peer networking remained a valued component at
          72 percent, while 69 percent of winners found the evaluation feedback
          genuinely useful in sharpening their sustainability and leadership
          strategies. Together, these insights underscore ACES 2025 not merely
          as a recognition platform, but as a credible catalyst for growth,
          reflection, and continuous improvement across Asia's leadership
          community.
        </div>
      </div>

      <div className="sus-pageElevenWinners">
        <div className="sus-pageElevenWinnerItem">
          <div className="sus-pageElevenWinnerImage">
            <img src="/winner-img1.png" alt="Nico Bambao" />
          </div>
          <div className="sus-pageElevenWinnerContent">
            <p className="sus-pageElevenWinnerQuote">
              ACES Awards has always been the most memorable and impactful
              international event for Globe. The gala dinner was exceptionally
              well organised, with strong programme clarity, professional
              staging and meaningful networking opportunities.
            </p>
            <p className="sus-pageElevenWinnerAuthor">
              Nico Bambao | VP People Experience, Globe Telecom, Philippines
            </p>
          </div>
        </div>

        <div className="sus-pageElevenWinnerItem">
          <div className="sus-pageElevenWinnerImage">
            <img src="/winner-img2.png" alt="Tejas Parmar" />
          </div>
          <div className="sus-pageElevenWinnerContent">
            <p className="sus-pageElevenWinnerQuote">
              Team made us feel special today and it felt like winning the
              Grammy award of corporate life. The ceremony was professionally
              executed, with excellent event flow, personalised winner services
              and high impact brand visibility.
            </p>
            <p className="sus-pageElevenWinnerAuthor">
              Tejias Parmar | CEO International Business, Suzlon Energy Ltd,
              India
            </p>
          </div>
        </div>

        <div className="sus-pageElevenWinnerItem">
          <div className="sus-pageElevenWinnerImage">
            <img src="/winner-img3.png" alt="Paolo Diaz" />
          </div>
          <div className="sus-pageElevenWinnerContent">
            <p className="sus-pageElevenWinnerQuote">
              It was a truly once in a lifetime experience. The ceremony
              reinforced our drive to scale our sustainability initiatives with
              even greater intention while strengthening our visibility in the
              industry.
            </p>
            <p className="sus-pageElevenWinnerAuthor">
              Paolo Diaz | Chief Strategy Officer, Gothong Southern, Philippines
            </p>
          </div>
        </div>

        <div className="sus-pageElevenWinnerItem">
          <div className="sus-pageElevenWinnerImage">
            <img src="/winner-img4.png" alt="Julia Govinden" />
          </div>
          <div className="sus-pageElevenWinnerContent">
            <p className="sus-pageElevenWinnerQuote">
              It was dazzling, professional and inspirational. The production
              quality and atmosphere created a memorable evening that celebrated
              organisations driving meaningful impact.
            </p>
            <p className="sus-pageElevenWinnerAuthor">
              Julia Govinden | United Through Sports, South Africa
            </p>
          </div>
        </div>
      </div>
    </div>
    <SustainabilityFooter data={data} pageNumber={pageNumber} hideLogo={true} />
  </section>
);

export const Page12 = ({
  data,
  pageNumber = "12",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section className="sus-pdf-page sus-pageTwelve">
    <div className="sus-pageTwelveBody">
      <div className="sus-pageTwelveTitle">
        <span className="sus-pageTwelveTitleAccent">WHAT TO EXPECT</span>
        <span className="sus-pageTwelveTitleMain">IN ACES 2026</span>
      </div>
      <div className="sus-pageTwelveSubtitle">Recognised. Respected. Real.</div>
      <div className="sus-pageTwelveText">
        Hear directly from leaders shaping Asia's future. ACES winners
        consistently describe the Awards as a catalyst for strengthened
        governance credibility, expanded regional networks, and elevated
        strategic influence. The experience extends beyond celebration,
        reinforcing measurable leadership distinction. As ACES 2026 advances, it
        continues to amplify organisations and individuals who demonstrate
        disciplined impact and forward looking leadership.
      </div>
      <span
        className="sus-pageTwelveBlock sus-pageTwelveBlockDark"
        aria-hidden="true"
      />
      <span
        className="sus-pageTwelveBlock sus-pageTwelveBlockGold"
        aria-hidden="true"
      />
      <span
        className="sus-pageTwelveBlock sus-pageTwelveBlockDarkRight"
        aria-hidden="true"
      />

      <div className="sus-pageTwelveVideoRow">
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/YNI4WGczyVQ"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 1"
        >
          <img src="/yt-img1.png" alt="Winner video thumbnail 1" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/s-be1Og4f48?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 2"
        >
          <img src="/yt-img2.png" alt="Winner video thumbnail 2" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/gc_5fXczYag?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 3"
        >
          <img src="/yt-img3.png" alt="Winner video thumbnail 3" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/ew_0oNvjugc?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 4"
        >
          <img src="/yt-img4.png" alt="Winner video thumbnail 4" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/LNZRgnVg3AI?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 5"
        >
          <img src="/yt-img5.png" alt="Winner video thumbnail 5" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="sus-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/5UMar5RDbIM?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 6"
        >
          <img src="/yt-img6.png" alt="Winner video thumbnail 6" />
          <span className="sus-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
      </div>

      <div className="sus-pageTwelveContentGrid">
        <div className="sus-pageTwelveLeftCol">
          <div className="sus-pageTwelveListenTitle">
            YOU SPOKE, WE LISTENED.
          </div>
          <div className="sus-pageTwelveListenSubtitle">
            Progress isn't just about applause - it's about accountability.
          </div>

          <div className="sus-pageTwelveStats">
            <div className="sus-pageTwelveStatItem">
              <div className="sus-pageTwelveIcon sus-pageTwelveIconGreen">
                ✔
              </div>
              95% rated the experience as exceptional or very good
            </div>
            <div className="sus-pageTwelveStatItem">
              <div className="sus-pageTwelveIcon sus-pageTwelveIconGreen">
                ✔
              </div>
              90% would recommend ACES to peers
            </div>
            <div className="sus-pageTwelveStatItem">
              <div className="sus-pageTwelveIcon sus-pageTwelveIconGreen">
                ✔
              </div>
              92% found post-award visibility valuable
            </div>
            <div className="sus-pageTwelveStatItem">
              <div className="sus-pageTwelveIcon sus-pageTwelveIconOrange">
                !
              </div>
              <div>
                Some raised concerns on briefing clarity and networking.
                We&apos;ve already enhanced prep tools and support for 2026.
              </div>
            </div>
          </div>
        </div>

        <div className="sus-pageTwelveRightCol">
          <div className="sus-pageTwelveAcesTitle">
            ACES 2026: LEADING WITH PURPOSE
          </div>
          <div className="sus-pageTwelveDetails">
            Dates: 15–16 October 2026
            <br />
            Venue: <i> Mandarin Oriental, Kuala Lumpur</i>
            <br />
            Host City:{" "}
            <span className="sus-pageTwelveDetailsHigh">
              Kuala Lumpur, Malaysia
            </span>
          </div>

          <div className="sus-pageTwelveWhatsNewTitle">
            What Defines ACES 2026
          </div>
          <div className="sus-pageTwelveWhatsNewList">
            <div className="sus-pageTwelveWhatsNewItem">
              Curated learning tracks shaped by regional priorities and global
              standards
            </div>
            <div className="sus-pageTwelveWhatsNewItem">
              Structured community engagement to foster long term leadership
              alliances
            </div>
            <div className="sus-pageTwelveWhatsNewItem">
              Legacy narratives and spotlight moments that honour enduring
              contribution
            </div>
          </div>
          <div className="sus-pageTwelveClosing">
            ACES 2026 convenes Asia's most respected leaders in a setting where
            recognition carries responsibility and celebration reinforces
            influence.
          </div>
        </div>
      </div>
    </div>
    <SustainabilityFooter data={data} pageNumber={pageNumber} hideLogo={true} />
  </section>
);

export const Page13 = ({
  data,
  pageNumber = "13",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section className="sus-pdf-page sus-pageThirteen">
    <div className="sus-pageThirteenBody">
      <div className="sus-pageThirteenHeading">
        <span className="sus-pageThirteenHeadingAccent">
          SECURE THE RECOGNITION &amp;
        </span>
        <span className="sus-pageThirteenHeadingMain">
          EXPOSURE YOUR ACCOMPLISHMENT DESERVES
        </span>
      </div>

      <span
        className="sus-pageThirteenBlock sus-pageThirteenBlockDark"
        aria-hidden="true"
      />
      <span
        className="sus-pageThirteenBlock sus-pageThirteenBlockGold"
        aria-hidden="true"
      />
      <span
        className="sus-pageThirteenBlock sus-pageThirteenBlockDarkRight"
        aria-hidden="true"
      />
      <span
        className="sus-pageThirteenBlock sus-pageThirteenBlockDarkLast"
        aria-hidden="true"
      />

      <div className="sus-pageThirteenFlow">
        <div className="sus-pageThirteenRow sus-pageThirteenRowOne">
          <div className="sus-pageThirteenImageWrap">
            <img src="/pg13img1.jpg" alt="Award winners celebration" />
          </div>
          <div className="sus-pageThirteenCard sus-pageThirteenCardOne">
            <div className="sus-pageThirteenCardHeader">
              <div className="sus-pageThirteenCardTitle">
                Choose your Award Winners Programme
              </div>
              <div className="sus-pageThirteenCardNumber">01</div>
            </div>
            <p className="sus-pageThirteenCardText">
              Explore the Award Winners Programme (AWP), designed to maximise
              strategic value and brand visibility through your participation in
              the ACES Awards.
            </p>
            <a
              className="sus-pageThirteenButton"
              href="https://www.acesawards.com/2237297"
              target="_blank"
              rel="noopener noreferrer"
            >
              See Options Here
            </a>
          </div>
        </div>

        <div className="sus-pageThirteenRow sus-pageThirteenRowTwo">
          <div className="sus-pageThirteenCard sus-pageThirteenCardTwo">
            <div className="sus-pageThirteenCardHeader">
              <div className="sus-pageThirteenCardNumber">02</div>
              <div className="sus-pageThirteenCardTitle">
                Submit Winner&apos;s Acceptance Form
              </div>
            </div>
            <p className="sus-pageThirteenCardText">
              Following your review of the available programmes, formalise your
              participation by submitting the Winner&apos;s Acceptance Form to
              the Secretariat.
            </p>
          </div>
          <div className="sus-pageThirteenImageWrap">
            <img src="/pg13img2.jpg" alt="Award acceptance moment" />
          </div>
        </div>

        <div className="sus-pageThirteenRow sus-pageThirteenRowThree">
          <div className="sus-pageThirteenImageWrap">
            <img
              src="/pg13img3.jpg"
              alt="Awards preparation and announcement"
            />
          </div>
          <div className="sus-pageThirteenCard sus-pageThirteenCardThree">
            <div className="sus-pageThirteenCardHeader">
              <div className="sus-pageThirteenCardTitle">
                Awards Preparation & Official Announcement
              </div>
              <div className="sus-pageThirteenCardNumber">03</div>
            </div>
            <p className="sus-pageThirteenCardText">
              With your selected Award Winners Programme in place, our team will
              collaborate with you to create impactful materials that amplify
              your recognition and communicate your achievements to key
              audiences.
            </p>
          </div>
        </div>
      </div>

      <div className="sus-pageThirteenClosing">
        Winners are required to subscribe to the Award Winners Program to
        publicise the win. Upon subscribing to the AWP, the secretariat will
        officially acknowledge and include the winner&apos;s name in all public
        collateral. Participation in the AWP is a vital investment, ensuring
        your achievements are showcased through various powerful channels
        engaged by the ACES Awards.
      </div>
    </div>
    <SustainabilityFooter data={data} pageNumber={pageNumber} hideLogo={true} />
  </section>
);

export const Page14 = ({
  data,
  pageNumber = "14",
}: {
  data: PdfData;
  pageNumber?: string;
}) => {
  const councilMembers = [
    {
      name: "Hemant Batra",
      role: "Honorary Chairman",
      bio: "Hemant, an international corporate strategist and socio-political activist, advocates for robust legal frameworks that ensure transparency and integrity in global business practices, alongside his commitment to fostering socio-economic progress through informed policy and advocacy.",
      image: "/council-img1.png",
    },
    {
      name: "Dr. Jayanthi Desan",
      role: "ESG Counsel",
      bio: "Dr. Jayanthi, a leading authority on ESG, she advocates for businesses to integrate social and environmental investments alongside economic goals, emphasising their role in fostering long-term success and community well-being.",
      image: "/council-img2.png",
    },
    {
      name: "Luis Bueno Nieto",
      role: "Director",
      bio: "Luis, a seasoned executive with over 20 years of international leadership experience, champions corporate social responsibility and talent development. Currently based in France, he is a dedicated advocate for motivation and team development in global corporations.",
      image: "/council-img3.png",
    },
  ];

  return (
    <section className="sus-pdf-page sus-pageFourteen">
      <span className="sus-pageFourteenBlockTopRight" aria-hidden="true" />
      <span className="sus-pageFourteenBlockMidLeft" aria-hidden="true" />

      <div className="sus-pageFourteenBody">
        <div className="sus-pageFourteenIntro">
          <div className="sus-pageFourteenTitle">
            <span className="sus-pageFourteenTitleAccent">THE ACES</span>
            <span className="sus-pageFourteenTitleMain">COUNCIL</span>
          </div>
          <p className="sus-pageFourteenText">
            The ACES Awards is governed by the ACES Council comprising board of
            directors, subject matter experts, leading industrialists, and is
            supported by a team of experts in academia, sustainability, and
            public policy.
          </p>
        </div>

        <div className="sus-pageFourteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="sus-pageFourteenCouncilItem">
              <div className="sus-pageFourteenImageFrame">
                <span
                  className="sus-pageFourteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="sus-pageFourteenImage"
                />
              </div>
              <div className="sus-pageFourteenMemberContent">
                <div className="sus-pageFourteenMemberName">{member.name}</div>
                <div className="sus-pageFourteenMemberRole">{member.role}</div>
                <p className="sus-pageFourteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <SustainabilityFooter
        data={data}
        pageNumber={pageNumber}
        hideLogo={true}
      />
    </section>
  );
};

export const Page15 = ({
  data,
  pageNumber = "15",
}: {
  data: PdfData;
  pageNumber?: string;
}) => {
  const councilMembers = [
    {
      name: "Susanna Posada",
      role: "Advisor",
      bio: "Susana, a highly sought-after ESG authority renowned in Europe, excels in elevating sustainability and communication. She works transversally across company areas, integrating sustainability into business strategy as a lever for competitiveness and innovation.",
      image: "/council-img4.png",
    },
    {
      name: "Freddy Ager",
      role: "Head of Research",
      bio: "Freddy is an expert in sustainability, EHS, and public policy. As an approved DOSHS OSH Advisor, he drives sustainable growth through research and strategic alliances. He holds a postgraduate degree in Occupational Safety and Health from Jomo Kenyatta University.",
      image: "/council-img5.png",
    },
    {
      name: "Nashdev Singh",
      role: "Project Director",
      bio: "Nashdev, an Associate Principal with MORS Group, has a diverse background in event production and business development. Advocating for inclusivity, diversity, and equality, he highlights corporations that implement progressive human resource policies and genuine employee care.",
      image: "/council-img6.png",
    },
    {
      name: "Dr. Janak Preet",
      role: "Commitee",
      bio: "Janak excels in transforming ESG innovation into business success. With a Ph.D. in Chemical Engineering specialising in renewable energy, her expertise spans hydrogen energy, CCUS, carbon mitigation, GHG accounting, and climate change policy. She drives ESG adoption across the region.",
      image: "/council-img7.png",
    },
  ];

  return (
    <section className="sus-pdf-page sus-pageFifteen">
      <span className="sus-pageFifteenBlockTopRight" aria-hidden="true" />
      <span className="sus-pageFifteenBlockMidLeft" aria-hidden="true" />

      <div className="sus-pageFifteenBody">
        <div className="sus-pageFifteenIntro">
          <div className="sus-pageFifteenTitle">
            <span className="sus-pageFifteenTitleAccent">THE ACES</span>
            <span className="sus-pageFifteenTitleMain">COUNCIL</span>
          </div>
        </div>

        <div className="sus-pageFifteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="sus-pageFifteenCouncilItem">
              <div className="sus-pageFifteenImageFrame">
                <span
                  className="sus-pageFifteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="sus-pageFifteenImage"
                />
              </div>
              <div className="sus-pageFifteenMemberContent">
                <div className="sus-pageFifteenMemberName">{member.name}</div>
                <div className="sus-pageFifteenMemberRole">{member.role}</div>
                <p className="sus-pageFifteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <SustainabilityFooter
        data={data}
        pageNumber={pageNumber}
        hideLogo={true}
      />
    </section>
  );
};

export const Page16 = ({
  data,
  pageNumber = "16",
}: {
  data: PdfData;
  pageNumber?: string;
}) => {
  const councilMembers = [
    {
      name: "Maverick Ling",
      role: "Commitee",
      bio: "Maverick brings nearly two decades of experience in technology transformation and enterprise growth. Known for strategic foresight and commercial discipline, he has helped organisations redesign operating models through digital innovation. At ACES, he challenges leaders to build resilient, adaptive institutions.",
      image: "/council-img8.png",
    },
    {
      name: "Benson Timothy",
      role: "Committee",
      bio: "Benson, a physicist and Research Consultant at ACES Institute, is known for his analytical prowess. He has conducted numerous research projects for Kenyan institutes, demonstrating a strong passion for data analysis and evidence-based decision-making.",
      image: "/council-img9.png",
    },
    {
      name: "Joyee Leong",
      role: "Commitee",
      bio: "Joyee is a sustainability consultant with a BSc in Chemical Engineering, advising listed companies and large SMEs across sectors. Her expertise includes sustainability reporting (Bursa, GRI, ISSB), carbon assessments, materiality analysis, and board governance aligned with MCCG. She brings data-driven insights to ensure fair, credible sustainability evaluations.",
      image: "/council-img10.png",
    },
  ];

  return (
    <section className="sus-pdf-page sus-pageSixteen">
      <span className="sus-pageSixteenBlockTopRight" aria-hidden="true" />
      <span className="sus-pageSixteenBlockMidLeft" aria-hidden="true" />

      <div className="sus-pageSixteenBody">
        <div className="sus-pageSixteenTitle">
          <span className="sus-pageSixteenTitleAccent">THE ACES</span>
          <span className="sus-pageSixteenTitleMain">COUNCIL</span>
        </div>

        <div className="sus-pageSixteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="sus-pageSixteenCouncilItem">
              <div className="sus-pageSixteenImageFrame">
                <span
                  className="sus-pageSixteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="sus-pageSixteenImage"
                />
              </div>
              <div className="sus-pageSixteenMemberContent">
                <div className="sus-pageSixteenMemberName">{member.name}</div>
                <div className="sus-pageSixteenMemberRole">{member.role}</div>
                <p className="sus-pageSixteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <SustainabilityFooter
        data={data}
        pageNumber={pageNumber}
        hideLogo={true}
      />
    </section>
  );
};

export const Page17 = ({
  data,
  pageNumber = "17",
}: {
  data: PdfData;
  pageNumber?: string;
}) => (
  <section className="sus-pdf-page sus-pageSeventeen">
    <div className="sus-pageSeventeenContactCard">
      <div className="sus-pageSeventeenContactImage">
        <img
          src={data?.user?.profilePicture || "/default-avatar.jpg"}
          alt={data?.user?.name || "Contact Person"}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
      <div className="sus-pageSeventeenContactDetails">
        <div className="sus-pageSeventeenContactName">
          {data?.user?.name || "N/A"}
        </div>
        {/* <div className="sus-pageSeventeenContactRole">Associate Principal</div> */}

        <div className="sus-pageSeventeenContactInfoItem">
          <div className="sus-pageSeventeenContactIcon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22 16.92V19.92C22.0011 20.1986 21.9441 20.4742 21.8325 20.7294C21.7209 20.9846 21.5573 21.2137 21.3521 21.4019C21.1468 21.5902 20.9046 21.7336 20.6418 21.8227C20.3789 21.9118 20.1014 21.9446 19.827 21.919C16.7777 21.5877 13.8552 20.5404 11.31 18.87C8.95604 17.3638 6.94635 15.3541 5.44001 13C3.76356 10.4437 2.71617 7.5256 2.38001 4.47998C2.35423 4.20491 2.38712 3.92671 2.47648 3.66324C2.56585 3.39977 2.70966 3.15696 2.89849 2.95101C3.08732 2.74507 3.31682 2.58079 3.57199 2.46903C3.82716 2.35728 4.10214 2.30058 4.38001 2.30005H7.38001C7.86475 2.2961 8.33306 2.47192 8.6948 2.79373C9.05655 3.11554 9.28822 3.56247 9.34501 4.04705C9.45107 5.09337 9.68968 6.12175 10.05 7.10005C10.1633 7.40424 10.1872 7.73444 10.1192 8.05206C10.0512 8.36968 9.89417 8.66162 9.66601 8.89405L8.35601 10.2C9.84654 12.8732 12.0084 15.068 14.659 16.5871L15.939 15.307C16.1687 15.0817 16.4571 14.9271 16.7709 14.861C17.0847 14.7949 17.4111 14.8199 17.712 14.9331C18.6684 15.2896 19.6748 15.5259 20.7 15.6311C21.1912 15.6895 21.6433 15.9288 22.0051 16.2581C22.3668 16.5874 22.5407 17.0694 22.5 17.56V16.92H22Z"
                fill="white"
              />
            </svg>
          </div>
          <div className="sus-pageSeventeenContactText">
            <div className="sus-pageSeventeenContactLabel">Phone</div>
            <div className="sus-pageSeventeenContactValue">
              {data?.user?.phone || "N/A"}
            </div>
          </div>
        </div>

        <div className="sus-pageSeventeenContactInfoItem">
          <div className="sus-pageSeventeenContactIcon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 6L12 13L2 6"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="sus-pageSeventeenContactText">
            <div className="sus-pageSeventeenContactLabel">Email</div>
            <div className="sus-pageSeventeenContactValue">
              {data?.user?.email || "N/A"}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const SustainabilityTemplate = forwardRef<
  HTMLDivElement,
  SustainabilityTemplateProps
>(({ data }, ref) => {
  // Calculate how many parameter pages are generated
  const allParams = [
    ...(data.pageSixParams || []),
    ...(data.pageSevenParams || []),
  ];
  const total = allParams.length;
  let parameterPageCount = 1;

  if (total <= 6) {
    parameterPageCount = 1;
  } else if (total === 8) {
    parameterPageCount = 2;
  } else {
    parameterPageCount = Math.ceil(total / 5);
  }

  // Calculate starting page number for pages after parameters
  const basePageNum = 6 + parameterPageCount;

  return (
    <div ref={ref} className="sus-pdf-root">
      <Page1Cover data={data} />
      <Page2Header data={data} />
      <Page3Intro data={data} />
      <Page4Highlights data={data} />
      <Page5Bars data={data} />
      <DynamicParameterPages data={data} />
      <Page8Join
        data={data}
        pageNumber={basePageNum.toString().padStart(2, "0")}
      />
      <Page9Placeholder
        data={data}
        pageNumber={(basePageNum + 1).toString().padStart(2, "0")}
      />
      <Page10
        data={data}
        pageNumber={(basePageNum + 2).toString().padStart(2, "0")}
      />
      <Page11
        data={data}
        pageNumber={(basePageNum + 3).toString().padStart(2, "0")}
      />
      <Page12
        data={data}
        pageNumber={(basePageNum + 4).toString().padStart(2, "0")}
      />
      <Page13
        data={data}
        pageNumber={(basePageNum + 5).toString().padStart(2, "0")}
      />
      <Page14
        data={data}
        pageNumber={(basePageNum + 6).toString().padStart(2, "0")}
      />
      <Page15
        data={data}
        pageNumber={(basePageNum + 7).toString().padStart(2, "0")}
      />
      <Page16
        data={data}
        pageNumber={(basePageNum + 8).toString().padStart(2, "0")}
      />
      <Page17
        data={data}
        pageNumber={(basePageNum + 9).toString().padStart(2, "0")}
      />
    </div>
  );
});

export default SustainabilityTemplate;
