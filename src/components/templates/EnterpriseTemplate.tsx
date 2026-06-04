import { forwardRef } from "react";
import "../../enterprise.css";
import type { PdfData } from "../../PdfDocument";
import { formatEnumLabel } from "../../utils/textFormat";
import { trimPastRecipientGroups } from "../../utils/pastRecipients";

type EnterpriseTemplateProps = {
  data: PdfData;
};

const EnterpriseFooter = ({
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
  <footer className="ent-pageFooter" style={style}>
    <div className="ent-pageFooterLeft">
      {!hideLogo &&
        (data.logoUrl ? (
          <img
            src={data.logoUrl}
            alt={`${data.company} logo`}
            className={
              data.logoGrayBackground === false
                ? "no-gray-bg"
                : data.logoGrayBackground === true
                  ? "gray-bg"
                  : "gray-bg"
            }
            data-debug={`logoGrayBackground: ${data.logoGrayBackground}`}
          />
        ) : (
          <div className="ent-pageFooterLeftPlaceholder">Company Logo</div>
        ))}
    </div>

    <div className="ent-pageFooterRight">
      <div className="ent-pageFooterBrand">
        <div className="ent-pageFooterBrandName">ACES AWARDS</div>
        <div className="ent-pageFooterBrandTagline">
          ASIA CORPORATE EXCELLENCE & SUSTAINABILITY AWARDS
        </div>
      </div>
      <div className="ent-pageFooterDivider" aria-hidden="true" />
      <div className="ent-pageFooterPage">
        <span className="ent-pageFooterPageLabel">page</span>
        <span className="ent-pageFooterPageNumber">{pageNumber}</span>
      </div>
    </div>
  </footer>
);

export const Page1Cover = ({ data }: { data: PdfData }) => {
  const yearValue = (data.year || "").toString();
  const firstHalf = yearValue.slice(0, 2);
  const secondHalf = yearValue.slice(2);
  const coverStyle = data.coverImageUrl
    ? { backgroundImage: `url(${data.coverImageUrl})` }
    : undefined;

  return (
    <section className="ent-pdf-page ent-cover" style={coverStyle}>
      <div className="ent-coverYear">
        {firstHalf && <span>{firstHalf}</span>}
        {secondHalf && <span>{secondHalf}</span>}
      </div>

      <div className="ent-coverFooter">
        <div className="ent-coverFooterLeft">
          {data.logoUrl ? (
            <div className="ent-coverLogo">
              <img
                src={data.logoUrl}
                alt={`${data.company || "Company"} logo`}
              />
            </div>
          ) : (
            <div className="ent-coverLogo ent-coverLogoPlaceholder">
              Company Logo
            </div>
          )}
        </div>
        <div className="ent-coverFooterRight">
          {data.company && (
            <div className="ent-coverInfo">
              <div className="ent-coverCompany">{data.company}</div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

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
  const finalPastRecipients = trimPastRecipientGroups(data.pastRecipients);

  // Use categoryShort for badge if available, otherwise use awardTitle lines
  const badgeLines = data.categoryShort
    ? data.categoryShort.split("\n").filter((line) => line.trim())
    : titleLines;

  return (
    <section className="ent-pdf-page ent-pageTwo">
      <div className="ent-pageTwoHeader">
        <div className="ent-pageTwoLeft">
          <div className="ent-pageTwoCongrats">CONGRATULATIONS</div>
          <div className="ent-pageTwoName">{data.company || data.name}</div>
          <div className="ent-pageTwoSubtitle">
            for winning {formattedAwardTitle}, ACES Awards {data.awardYear}
          </div>
        </div>
        <div className="ent-pageTwoBadge">
          <img src="/badge.png" alt="Award badge" />
          <div className="ent-pageTwoBadgeText">
            {badgeLines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </div>
          <div className="ent-pageTwoBadgeYear">{data.awardYear}</div>
        </div>
      </div>

      <div className="ent-pageTwoContent">
        <div className="pageTwoColumn">
          <div className="ent-pageTwoSectionTitle">
            OFFICIAL STATEMENT
            <br />
            FROM THE ACES COUNCIL
          </div>
          <div className="ent-pageTwoBodyText">
            {data.officialStatementBody}
          </div>
        </div>

        <div className="pageTwoColumn">
          <div className="ent-pageTwoSectionTitle">
            PAST RECIPIENTS IN THIS
            <br />
            AWARD CATEGORY
          </div>

          <div className="ent-pageTwoRecipients">
            {finalPastRecipients.length > 0 &&
              finalPastRecipients.map((group, i) => (
                <div key={i}>
                  <div className="ent-pageTwoRecipientYear">{group.year}</div>
                  {group.entries.map((entry, j) => (
                    <div key={j} className="ent-pageTwoRecipientEntry">
                      {entry}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="ent-pageTwoCeremony">
        <img src="/ceremony.png" alt="Ceremony" />
      </div>

      <EnterpriseFooter data={data} pageNumber="02" />
    </section>
  );
};

export const Page3Intro = ({ data }: { data: PdfData }) => (
  <section
    className="ent-pdf-page ent-pageThree"
    style={{ backgroundImage: "url(/page3bg.png)" }}
  >
    <div className="ent-pageThreeTopRow">
      <div className="ent-pageThreeTopBlock" aria-hidden="true" />
    </div>
    <div className="ent-pageThreeBody">
      <div className="ent-pageThreeTitle">
        <span className="ent-pageThreeTitleAccent">MESSAGE</span>
        <span className="ent-pageThreeTitleMain">FROM PRESIDENT</span>
      </div>

      <div className="ent-pageThreeLeadBlock">
        <span className="ent-pageThreeLeadBar" aria-hidden="true" />
        <div className="ent-pageThreeLeadContent">
          <div className="ent-pageThreeLeadTitle">
            SETTING THE BENCHMARK FOR ENDURING IMPACT
          </div>
          <p className="ent-pageThreeLeadText">
            At the ACES Awards 2026, we recognise leaders and organisations who
            have moved beyond ambition to deliver measurable impact. This year’s
            theme, Setting the Benchmark for Enduring Impact, reflects the
            rising expectations across Asia, where performance must be
            sustainable, governance transparent and growth anchored in long term
            value creation. Our 2026 winners embody this standard. They lead
            with discipline, innovation and accountability, demonstrating that
            enduring leadership is defined not only by vision, but by measurable
            and lasting contribution.
          </p>
        </div>
      </div>

      <div className="ent-pageThreeQuoteBlock">
        <div className="ent-pageThreeQuoteHeader">
          <span className="ent-pageThreeQuoteMark">"</span>
          <span className="ent-pageThreeQuoteLine" aria-hidden="true" />
        </div>
        <div className="ent-pageThreeQuoteText">
          {data.presidentMessage && <p>{data.presidentMessage}</p>}
        </div>
        <div className="ent-pageThreeSignature">
          <div className="ent-pageThreeSignerTitle">President, ACES Awards</div>
          <div className="ent-pageThreeSigner">Dr. Shanggari Balakrishnan</div>
        </div>
      </div>
    </div>

    <EnterpriseFooter data={data} pageNumber="03" />
  </section>
);

export const Page4Highlights = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageFour">
    <div className="ent-pageFourHeader">
      <div className="ent-pageFourHeaderTitle">
        <span className="ent-pageFourHeaderAccent">ACHIEVEMENT</span>
        <span className="ent-pageFourHeaderMain">HIGHLIGHTS</span>
      </div>
      <span className="ent-pageFourHeaderBlock" aria-hidden="true" />
    </div>

    <div className="ent-pageFourTop">
      <div className="ent-pageFourImageWrap">
        <img src="/pg4LImage.png" alt="Achievement highlight" />
      </div>
      <div className="pageFourFeature">
        <div className="ent-pageFourFeatureTitle">
          {data.pageFourFeatureTitle}
        </div>
        <span className="ent-pageFourFeatureRule" aria-hidden="true" />
        <p className="ent-pageFourFeatureText">{data.pageFourFeatureText}</p>
      </div>
    </div>

    <div className="ent-pageFourGrid">
      {data.pageFourHighlights &&
        data.pageFourHighlights.map((highlight, index) => (
          <div key={index} className="pageFourCard">
            <div className="ent-pageFourCardTitle">{highlight.title}</div>
            <p className="ent-pageFourCardText">{highlight.text}</p>
          </div>
        ))}
    </div>

    <EnterpriseFooter data={data} pageNumber="04" />
  </section>
);

export const Page5Bars = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageFive">
    <div className="ent-pageFiveBar ent-pageFiveBarLeft" aria-hidden="true" />
    <div className="ent-pageFiveBar ent-pageFiveBarRight" aria-hidden="true" />
    <div className="ent-pageFiveBody">
      <div className="ent-pageFiveTitle">
        <span className="ent-pageFiveTitleAccent">EVALUATION</span>
        <span className="ent-pageFiveTitleMain">OVERVIEW</span>
      </div>

      <div className="ent-pageFiveSectionTitle">EXECUTIVE SUMMARY</div>
      <div className="ent-pageFiveParagraphs">
        {data.pageFiveExecutiveSummary &&
          data.pageFiveExecutiveSummary
            .split("\n")
            .map((line, i) =>
              line.trim() ? <p key={i}>{line}</p> : <br key={i} />,
            )}
      </div>

      <div className="ent-pageFiveSectionTitle">
        LEGEND FOR EVALUATION PARAMETERS
      </div>
      <div className="ent-pageFiveLegend">
        <div className="ent-pageFiveLegendRow">
          <div className="ent-pageFiveLegendLabel ent-pageFiveLegendLabelGreen">
            EXEMPLARY
          </div>
          <div className="ent-pageFiveLegendText">
            At this level, there is an exceptional demonstration of proficiency
            and expertise, consistently surpassing expectations. Actions and
            decisions set a benchmark for others, reflecting a profound
            understanding of the industry and a proactive approach to addressing
            challenges and capitalizing on opportunities.
          </div>
        </div>
        <div className="ent-pageFiveLegendRow">
          <div className="ent-pageFiveLegendLabel ent-pageFiveLegendLabelGold">
            PROFICIENT
          </div>
          <div className="ent-pageFiveLegendText">
            At this level, there is notable competence and effectiveness.
            Standard performance criteria are not only met but often exceeded,
            with sound judgment and the ability to drive positive outcomes.
            Contributions are of significant value to the organization.
          </div>
        </div>
        <div className="ent-pageFiveLegendRow">
          <div className="ent-pageFiveLegendLabel ent-pageFiveLegendLabelAmber">
            DEVELOPING
          </div>
          <div className="ent-pageFiveLegendText">
            At this level, there is an ongoing development of skills and
            accumulation of experience. Performance may exhibit variability, and
            in some instances, there may be insufficient data to comprehensively
            assess the impact. Continuous improvement and learning are strongly
            encouraged to achieve higher levels of proficiency.
          </div>
        </div>
      </div>
    </div>
    <EnterpriseFooter data={data} pageNumber="05" />
  </section>
);

export const Page6Parameters = ({ data }: { data: PdfData }) => {
  const formattedAwardTitle = formatEnumLabel(data.awardTitle);

  return (
    <section className="ent-pdf-page ent-pageSix">
      <div className="ent-pageSixBody">
        <div className="ent-pageFiveTitle">
          <span className="ent-pageFiveTitleAccent">CORE</span>
          <span className="ent-pageFiveTitleMain">PARAMETERS</span>
        </div>
        <div className="ent-pagesixSectionTitle">{formattedAwardTitle}</div>

        <div className="ent-pageSixParameters">
          {data.pageSixParams &&
            data.pageSixParams.map((param, index) => (
              <div className="ent-pageSixParameter" key={index}>
                <div
                  className={`ent-pageSixParameterBar ${
                    param.color === "gold"
                      ? "ent-pageSixParameterBarGold"
                      : param.color === "yellow"
                        ? "ent-pageSixParameterBarYellow"
                        : param.color === "gray"
                          ? "ent-pageSixParameterBarGray"
                          : "ent-pageSixParameterBarGreen"
                  }`}
                  aria-hidden="true"
                />
                <div className="ent-pageSixParameterContent">
                  <div className="ent-pageSixParameterTitle">{param.title}</div>
                  <div className="ent-pageSixParameterText">{param.text}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
      <EnterpriseFooter data={data} pageNumber="06" />
    </section>
  );
};

export const Page7Parameters = ({ data }: { data: PdfData }) => {
  const formattedAwardTitle = formatEnumLabel(data.awardTitle);

  return (
    <section className="ent-pdf-page ent-pageSix">
      <div className="ent-pageSixBody">
        <div className="ent-pageFiveTitle">
          <span className="ent-pageFiveTitleAccent">CORE</span>
          <span className="ent-pageFiveTitleMain">PARAMETERS</span>
        </div>
        <div className="ent-pagesixSectionTitle">{formattedAwardTitle}</div>

        <div className="ent-pageSixParameters">
          {data.pageSevenParams &&
            data.pageSevenParams.map((param, index) => (
              <div className="ent-pageSixParameter" key={index}>
                <div
                  className={`ent-pageSixParameterBar ${
                    param.color === "gold"
                      ? "ent-pageSixParameterBarGold"
                      : param.color === "yellow"
                        ? "ent-pageSixParameterBarYellow"
                        : param.color === "gray"
                          ? "ent-pageSixParameterBarGray"
                          : "ent-pageSixParameterBarGreen"
                  }`}
                  aria-hidden="true"
                />
                <div className="ent-pageSixParameterContent">
                  <div className="ent-pageSixParameterTitle">{param.title}</div>
                  <div className="ent-pageSixParameterText">{param.text}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
      <EnterpriseFooter data={data} pageNumber="07" />
    </section>
  );
};

export const Page8Join = ({ data }: { data: PdfData }) => (
  <section
    className="ent-pdf-page ent-pageEight"
    style={{ backgroundImage: "url(/pg8bg.png)" }}
  >
    <div className="ent-pageEightBody">
      <div className="ent-pageEightHeader">
        <div className="ent-pageEightIntro">
          <div className="ent-pageEightTitle">
            <span className="ent-pageEightTitleAccent">JOIN THE EXCLUSIVE</span>
            <span className="ent-pageEightTitleMain">ACES CIRCLE</span>
          </div>
          <div className="ent-pageEightDescription">
            Being part of the ACES Circle, now with over{" "}
            <span className="ent-pageEightHighlight">626 elite members</span>,
            means joining an influential Asia network dedicated to driving
            change, fostering innovation, and gaining visibility for your
            achievements.
          </div>
        </div>

        <div className="ent-pageEightStatWrap">
          <div
            className="ent-pageEightStatCard"
            aria-label="ACES Circle members"
          >
            <div className="ent-pageEightStatNumber">626</div>
            <div className="ent-pageEightStatLabel">MEMBERS</div>
            <div className="ent-pageEightStatSub">as of 2025</div>
            <div className="ent-pageEightStatRule" aria-hidden="true" />
          </div>
          <div className="ent-pageEightStatBar" aria-hidden="true" />
        </div>
      </div>

      <div className="ent-pageEightValueRow">
        <div className="ent-pageEightAccentBlock" aria-hidden="true" />
        <div className="ent-pageEightValueCards">
          <div className="ent-pageEightValueCard ent-pageEightValueCardGold">
            <div className="ent-pageEightValueTitle">BOOST</div>
            <div className="ent-pageEightValueText">
              brand value, employee appeal, and investor confidence
            </div>
          </div>
          <div className="ent-pageEightValueCard ent-pageEightValueCardBlack">
            <div className="ent-pageEightValueTitle ent-pageEightValueTitleGold">
              GAIN
            </div>
            <div className="ent-pageEightValueText ent-pageEightValueTextGold">
              visibility through powerful media comms solutions
            </div>
          </div>
          <div className="ent-pageEightValueCard ent-pageEightValueCardGold">
            <div className="ent-pageEightValueTitle">EXPAND</div>
            <div className="ent-pageEightValueText">
              your professional network with elite ACES Circle
            </div>
          </div>
          <div className="ent-pageEightValueCard ent-pageEightValueCardBlack">
            <div className="ent-pageEightValueTitle ent-pageEightValueTitleGold">
              LEARN
            </div>
            <div className="ent-pageEightValueText ent-pageEightValueTextGold">
              from Asia's foremost thinkers and celebrate your success.
            </div>
          </div>
        </div>
      </div>
    </div>
    <EnterpriseFooter data={data} pageNumber="08" hideLogo />
  </section>
);

export const Page9Placeholder = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageNine">
    <div className="ent-pageNineBody">
      <div className="ent-pageNineTitle">
        <span className="ent-pageNineTitleAccent">REVISITING ACES 2025</span>
        <span className="ent-pageNineTitleMain">DEFINING MOMENTS</span>
      </div>

      <div className="ent-pageNineContent">
        <div className="ent-pageNineContentTitle">
          A Celebration of Leadership,
          <br />
          Legacy and Impact
        </div>
        <div className="ent-pageNineContentText">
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

      <div className="ent-pageNineRating">
        <div className="ent-pageNineRatingText">
          Every ACES journey ends with applause, but also with reflection.
          <br />
          We asked our 2025 winners to share their honest thoughts. The results
          were overwhelmingly positive, and where we fell short, we took note,
          improved, and made it right.
        </div>
        <div className="ent-pageNineRatingTitle">
          ACES 2025: HOW YOU RATED US?
        </div>
      </div>
    </div>
    <EnterpriseFooter
      data={data}
      pageNumber="09"
      hideLogo={true}
      style={{ transform: "translateY(30px)" }}
    />
  </section>
);

export const Page10 = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageTen">
    <div className="ent-pageTenHeader">
      <div className="ent-pageTenHeaderOverlay" />
      <div className="ent-pageTenHeaderContent">
        <div className="ent-pageTenTitle">
          <span className="ent-pageTenTitleAccent">TWO DAYS THAT</span>
          <span className="ent-pageTenTitleMain">DEFINED IMPACT</span>
        </div>
      </div>
    </div>
    <span
      className="ent-pageTenBlock ent-pageTenBlockGold"
      aria-hidden="true"
    />

    <div className="ent-pageTenContent">
      <div className="ent-pageTenSectionOne">
        <div className="ent-pageTenSectionOneLeft">
          <div className="ent-pageTenTextCard">
            <div className="ent-pageTenTextHeader">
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
        <div className="ent-pageTenSectionOneRight">
          <div className="ent-pageTenImageGrid">
            <img src="/pg10img1.jpg" alt="ACES Summit ceremony" />
          </div>
        </div>
      </div>

      <div className="ent-pageTenSectionTwo">
        <div className="ent-pageTenVoicesCard">
          <h3>Voices from Regional Leaders</h3>
          <div className="ent-pageTenVoicesContent">
            <p className="ent-pageTenVoicesContentText">
              The summit is very engaging and an appropriate platform for
              networking and showcasing best practices. The discussions on ACES
              2025 themes and sustainability were timely, practical and highly
              relevant for business leaders today.
            </p>
            <p className="ent-pageTenVoicesAuthor">
              <strong>Vera Alejandria</strong>, AVP Sustainability, Cebu
              Landmasters Inc., Philippines
            </p>

            <p className="ent-pageTenVoicesContentText">
              The summit was insightful and rich with relevant information. It
              delivered focused carbon management discussions with strong peer
              engagement and professional execution.
            </p>
            <p className="ent-pageTenVoicesAuthor">
              <strong>Maria Florentina Magistrado</strong>, Environmental
              Manager, Acciona Construction Philippines
            </p>

            <p className="ent-pageTenVoicesContentText">
              The sharing and roundtable discussions generated concrete and
              actionable solutions. The programme design delivered meaningful
              business insights while facilitating active collaboration among
              regional leaders.
            </p>
            <p className="ent-pageTenVoicesAuthor">
              <strong>Sethaphong Phadungpisuth</strong>, CEO, Gnosis Company
              Limited, Thailand
            </p>

            <p className="ent-pageTenVoicesContentText">
              The discussions were very engaging and fruitful. The curated
              interactions and breakout sessions generated relevant carbon
              management insights with meaningful networking opportunities.
            </p>
            <p className="ent-pageTenVoicesAuthor">
              <strong>Haniff Bin Mahd Aris</strong>, Manager, Corporate
              Planning, Commerce Dot Com Sdn Bhd, Malaysia
            </p>
          </div>
        </div>
      </div>

      <div className="ent-pageTenSectionThree">
        <div className="ent-pageTenSectionThreeLeft">
          <div className="ent-pageTenImageGrid2">
            <img src="/pg10img2.jpg" alt="ACES Awards ceremony" />
            <img src="/pg10img3.jpg" alt="Awards presentation" />
          </div>
        </div>
        <div className="ent-pageTenSectionThreeRight">
          <div className="ent-pageTenTextCard">
            <div className="ent-pageTenTextHeader">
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
              className="ent-pageTenButton"
            >
              Read more on ACES 2025
            </a>
          </div>
        </div>
      </div>
    </div>

    <EnterpriseFooter data={data} pageNumber="10" hideLogo={true} />
  </section>
);

export const Page11 = ({ data }: { data: PdfData }) => (
  <section
    className="ent-pdf-page ent-pageEleven"
    style={{ backgroundImage: "url(/pg11bg.png)" }}
  >
    <div className="ent-pageElevenBody">
      <div className="ent-pageElevenTitle">
        <span className="ent-pageElevenTitleAccent">ACES 2025 WINNERS</span>
        <span className="ent-pageElevenTitleMain">IMPRESSIONS</span>
      </div>

      <div className="ent-pageElevenSubtitle">
        What Our Winners Appreciated the Most
      </div>

      <div className="ent-pageElevenContent">
        <div className="ent-pageElevenSurveyList">
          <div className="ent-pageElevenSurveyItem">
            <div className="ent-pageElevenSurveyLabel">
              AWP Deliverables Effectiveness
            </div>
            <div className="ent-pageElevenSurveyBarContainer">
              <div className="ent-pageElevenSurveyBarBg">
                <div
                  className="ent-pageElevenSurveyBarFill ent-bar-gold"
                  style={{ width: "92%" }}
                />
              </div>
              <div className="ent-pageElevenSurveyValue">92%</div>
            </div>
          </div>

          <div className="ent-pageElevenSurveyItem">
            <div className="ent-pageElevenSurveyLabel">
              Professionalism of ACES Team
            </div>
            <div className="ent-pageElevenSurveyBarContainer">
              <div className="ent-pageElevenSurveyBarBg">
                <div
                  className="ent-pageElevenSurveyBarFill ent-bar-green"
                  style={{ width: "89%" }}
                />
              </div>
              <div className="ent-pageElevenSurveyValue">89%</div>
            </div>
          </div>

          <div className="ent-pageElevenSurveyItem">
            <div className="ent-pageElevenSurveyLabel">Host Venue Choice</div>
            <div className="ent-pageElevenSurveyBarContainer">
              <div className="ent-pageElevenSurveyBarBg">
                <div
                  className="ent-pageElevenSurveyBarFill ent-bar-yellow"
                  style={{ width: "91%" }}
                />
              </div>
              <div className="ent-pageElevenSurveyValue">91%</div>
            </div>
          </div>

          <div className="ent-pageElevenSurveyItem">
            <div className="ent-pageElevenSurveyLabel">
              Chance to Network with Peers
            </div>
            <div className="ent-pageElevenSurveyBarContainer">
              <div className="ent-pageElevenSurveyBarBg">
                <div
                  className="ent-pageElevenSurveyBarFill ent-bar-dark"
                  style={{ width: "72%" }}
                />
              </div>
              <div className="ent-pageElevenSurveyValue">72%</div>
            </div>
          </div>

          <div className="ent-pageElevenSurveyItem">
            <div className="ent-pageElevenSurveyLabel">
              Evaluation Feedback Usefulness
            </div>
            <div className="ent-pageElevenSurveyBarContainer">
              <div className="ent-pageElevenSurveyBarBg">
                <div
                  className="ent-pageElevenSurveyBarFill ent-bar-olive"
                  style={{ width: "69%" }}
                />
              </div>
              <div className="ent-pageElevenSurveyValue">69%</div>
            </div>
          </div>
        </div>

        <div className="ent-pageElevenText">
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

      <div className="ent-pageElevenWinners">
        <div className="ent-pageElevenWinnerItem">
          <div className="ent-pageElevenWinnerImage">
            <img src="/winner-img1.png" alt="Nico Bambao" />
          </div>
          <div className="ent-pageElevenWinnerContent">
            <p className="ent-pageElevenWinnerQuote">
              ACES Awards has always been the most memorable and impactful
              international event for Globe. The gala dinner was exceptionally
              well organised, with strong programme clarity, professional
              staging and meaningful networking opportunities.
            </p>
            <p className="ent-pageElevenWinnerAuthor">
              Nico Bambao | VP People Experience, Globe Telecom, Philippines
            </p>
          </div>
        </div>

        <div className="ent-pageElevenWinnerItem">
          <div className="ent-pageElevenWinnerImage">
            <img src="/winner-img2.png" alt="Tejas Parmar" />
          </div>
          <div className="ent-pageElevenWinnerContent">
            <p className="ent-pageElevenWinnerQuote">
              Team made us feel special today and it felt like winning the
              Grammy award of corporate life. The ceremony was professionally
              executed, with excellent event flow, personalised winner services
              and high impact brand visibility.
            </p>
            <p className="ent-pageElevenWinnerAuthor">
              Tejias Parmar | CEO International Business, Suzlon Energy Ltd,
              India
            </p>
          </div>
        </div>

        <div className="ent-pageElevenWinnerItem">
          <div className="ent-pageElevenWinnerImage">
            <img src="/winner-img3.png" alt="Paolo Diaz" />
          </div>
          <div className="ent-pageElevenWinnerContent">
            <p className="ent-pageElevenWinnerQuote">
              It was a truly once in a lifetime experience. The ceremony
              reinforced our drive to scale our sustainability initiatives with
              even greater intention while strengthening our visibility in the
              industry.
            </p>
            <p className="ent-pageElevenWinnerAuthor">
              Paolo Diaz | Chief Strategy Officer, Gothong Southern, Philippines
            </p>
          </div>
        </div>

        <div className="ent-pageElevenWinnerItem">
          <div className="ent-pageElevenWinnerImage">
            <img src="/winner-img4.png" alt="Julia Govinden" />
          </div>
          <div className="ent-pageElevenWinnerContent">
            <p className="ent-pageElevenWinnerQuote">
              It was dazzling, professional and inspirational. The production
              quality and atmosphere created a memorable evening that celebrated
              organisations driving meaningful impact.
            </p>
            <p className="ent-pageElevenWinnerAuthor">
              Julia Govinden | United Through Sports, South Africa
            </p>
          </div>
        </div>
      </div>
    </div>
    <EnterpriseFooter data={data} pageNumber="11" hideLogo={true} />
  </section>
);

export const Page12 = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageTwelve">
    <div className="ent-pageTwelveBody">
      <div className="ent-pageTwelveTitle">
        <span className="ent-pageTwelveTitleAccent">WHAT TO EXPECT</span>
        <span className="ent-pageTwelveTitleMain">IN ACES 2026</span>
      </div>
      <div className="ent-pageTwelveSubtitle">Recognised. Respected. Real.</div>
      <div className="ent-pageTwelveText">
        Hear directly from leaders shaping Asia's future. ACES winners
        consistently describe the Awards as acatalyst for strengthened
        governance credibility, expanded regional networks, and elevated
        strategic influence. The experience extends beyond celebration,
        reinforcing measurable leadership distinction. As ACES 2026 advances, it
        continues to amplify organisations and individuals who demonstrate
        disciplined impact and forward looking leadership.
      </div>
      <span
        className="ent-pageTwelveBlock ent-pageTwelveBlockDark"
        aria-hidden="true"
      />
      <span
        className="ent-pageTwelveBlock ent-pageTwelveBlockGold"
        aria-hidden="true"
      />
      <span
        className="ent-pageTwelveBlock ent-pageTwelveBlockDarkRight"
        aria-hidden="true"
      />

      <div className="ent-pageTwelveVideoRow">
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/YNI4WGczyVQ"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 1"
        >
          <img src="/yt-img1.png" alt="Winner video thumbnail 1" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/s-be1Og4f48?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 2"
        >
          <img src="/yt-img2.png" alt="Winner video thumbnail 2" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/gc_5fXczYag?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 3"
        >
          <img src="/yt-img3.png" alt="Winner video thumbnail 3" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/ew_0oNvjugc?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 4"
        >
          <img src="/yt-img4.png" alt="Winner video thumbnail 4" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/LNZRgnVg3AI?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 5"
        >
          <img src="/yt-img5.png" alt="Winner video thumbnail 5" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
        <a
          className="ent-pageTwelveVideoLink"
          href="https://www.youtube.com/shorts/5UMar5RDbIM?feature=share"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play winner video 6"
        >
          <img src="/yt-img6.png" alt="Winner video thumbnail 6" />
          <span className="ent-pageTwelveVideoPlay" aria-hidden="true" />
        </a>
      </div>

      <div className="ent-pageTwelveContentGrid">
        <div className="ent-pageTwelveLeftCol">
          <div className="ent-pageTwelveListenTitle">
            YOU SPOKE, WE LISTENED.
          </div>
          <div className="ent-pageTwelveListenSubtitle">
            Progress isn't just about applause - it's about accountability.
          </div>

          <div className="ent-pageTwelveStats">
            <div className="ent-pageTwelveStatItem">
              <div className="ent-pageTwelveIcon ent-pageTwelveIconGreen">
                ✔
              </div>
              95% rated the experience as exceptional or very good
            </div>
            <div className="ent-pageTwelveStatItem">
              <div className="ent-pageTwelveIcon ent-pageTwelveIconGreen">
                ✔
              </div>
              90% would recommend ACES to peers
            </div>
            <div className="ent-pageTwelveStatItem">
              <div className="ent-pageTwelveIcon ent-pageTwelveIconGreen">
                ✔
              </div>
              92% found post-award visibility valuable
            </div>
            <div className="ent-pageTwelveStatItem">
              <div className="ent-pageTwelveIcon ent-pageTwelveIconOrange">
                !
              </div>
              <div>
                Some raised concerns on briefing clarity and networking.
                We&apos;ve already enhanced prep tools and support for 2026.
              </div>
            </div>
          </div>
        </div>

        <div className="ent-pageTwelveRightCol">
          <div className="ent-pageTwelveAcesTitle">
            ACES 2026: LEADING WITH PURPOSE
          </div>
          <div className="ent-pageTwelveDetails">
            Dates: 15–16 October 2026
            <br />
            Venue: <i> Mandarin Oriental, Kuala Lumpur</i>
            <br />
            Host City:{" "}
            <span className="ent-pageTwelveDetailsHigh">
              Kuala Lumpur, Malaysia
            </span>
          </div>

          <div className="ent-pageTwelveWhatsNewTitle">
            What Defines ACES 2026
          </div>
          <div className="ent-pageTwelveWhatsNewList">
            <div className="ent-pageTwelveWhatsNewItem">
              Curated learning tracks shaped by regional priorities and global
              standards
            </div>
            <div className="ent-pageTwelveWhatsNewItem">
              Structured community engagement to foster long term leadership
              alliances
            </div>
            <div className="ent-pageTwelveWhatsNewItem">
              Legacy narratives and spotlight moments that honour enduring
              contribution
            </div>
          </div>
          <div className="ent-pageTwelveClosing">
            ACES 2026 convenes Asia's most respected leaders in a setting where
            recognition carries responsibility and celebration reinforces
            influence.
          </div>
        </div>
      </div>
    </div>
    <EnterpriseFooter data={data} pageNumber="12" hideLogo={true} />
  </section>
);

export const Page13 = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageThirteen">
    <div className="ent-pageThirteenBody">
      <div className="ent-pageThirteenHeading">
        <span className="ent-pageThirteenHeadingAccent">
          SECURE THE RECOGNITION &amp;
        </span>
        <span className="ent-pageThirteenHeadingMain">
          EXPOSURE YOUR ACCOMPLISHMENT DESERVES
        </span>
      </div>

      <span
        className="ent-pageThirteenBlock ent-pageThirteenBlockDark"
        aria-hidden="true"
      />
      <span
        className="ent-pageThirteenBlock ent-pageThirteenBlockGold"
        aria-hidden="true"
      />
      <span
        className="ent-pageThirteenBlock ent-pageThirteenBlockDarkRight"
        aria-hidden="true"
      />
      <span
        className="ent-pageThirteenBlock ent-pageThirteenBlockDarkLast"
        aria-hidden="true"
      />

      <div className="ent-pageThirteenFlow">
        <div className="ent-pageThirteenRow ent-pageThirteenRowOne">
          <div className="ent-pageThirteenImageWrap">
            <img src="/pg13img1.jpg" alt="Award winners celebration" />
          </div>
          <div className="ent-pageThirteenCard ent-pageThirteenCardOne">
            <div className="ent-pageThirteenCardHeader">
              <div className="ent-pageThirteenCardTitle">
                Choose your Award Winners Programme
              </div>
              <div className="ent-pageThirteenCardNumber">01</div>
            </div>
            <p className="ent-pageThirteenCardText">
              Explore the Award Winners Programme (AWP), designed to maximise
              strategic value and brand visibility through your participation in
              the ACES Awards.
            </p>
            <a
              className="ent-pageThirteenButton"
              href="https://www.acesawards.com/2237297"
              target="_blank"
              rel="noopener noreferrer"
            >
              See Options Here
            </a>
          </div>
        </div>

        <div className="ent-pageThirteenRow ent-pageThirteenRowTwo">
          <div className="ent-pageThirteenCard ent-pageThirteenCardTwo">
            <div className="ent-pageThirteenCardHeader">
              <div className="ent-pageThirteenCardNumber">02</div>
              <div className="ent-pageThirteenCardTitle">
                Submit Winner&apos;s Acceptance Form
              </div>
            </div>
            <p className="ent-pageThirteenCardText">
              Following your review of the available programmes, formalise your
              participation by submitting the Winner&apos;s Acceptance Form to
              the Secretariat.
            </p>
          </div>
          <div className="ent-pageThirteenImageWrap">
            <img src="/pg13img2.jpg" alt="Award acceptance moment" />
          </div>
        </div>

        <div className="ent-pageThirteenRow ent-pageThirteenRowThree">
          <div className="ent-pageThirteenImageWrap">
            <img
              src="/pg13img3.jpg"
              alt="Awards preparation and announcement"
            />
          </div>
          <div className="ent-pageThirteenCard ent-pageThirteenCardThree">
            <div className="ent-pageThirteenCardHeader">
              <div className="ent-pageThirteenCardTitle">
                Awards Preparation & Official Announcement
              </div>
              <div className="ent-pageThirteenCardNumber">03</div>
            </div>
            <p className="ent-pageThirteenCardText">
              With your selected Award Winners Programme in place, our team will
              collaborate with you to create impactful materials that amplify
              your recognition and communicate your achievements to key
              audiences.
            </p>
          </div>
        </div>
      </div>

      <div className="ent-pageThirteenClosing">
        Winners are required to subscribe to the Award Winners Program to
        publicise the win. Upon subscribing to the AWP, the secretariat will
        officially acknowledge and include the winner&apos;s name in all public
        collateral. Participation in the AWP is a vital investment, ensuring
        your achievements are showcased through various powerful channels
        engaged by the ACES Awards.
      </div>
    </div>
    <EnterpriseFooter data={data} pageNumber="13" hideLogo={true} />
  </section>
);

export const Page14 = ({ data }: { data: PdfData }) => {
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
    <section className="ent-pdf-page ent-pageFourteen">
      <span className="ent-pageFourteenBlockTopRight" aria-hidden="true" />
      <span className="ent-pageFourteenBlockMidLeft" aria-hidden="true" />

      <div className="ent-pageFourteenBody">
        <div className="ent-pageFourteenIntro">
          <div className="ent-pageFourteenTitle">
            <span className="ent-pageFourteenTitleAccent">THE ACES</span>
            <span className="ent-pageFourteenTitleMain">COUNCIL</span>
          </div>
          <p className="ent-pageFourteenText">
            The ACES Awards is governed by the ACES Council comprising board of
            directors, subject matter experts, leading industrialists, and is
            supported by a team of experts in academia, sustainability, and
            public policy.
          </p>
        </div>

        <div className="ent-pageFourteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="ent-pageFourteenCouncilItem">
              <div className="ent-pageFourteenImageFrame">
                <span
                  className="ent-pageFourteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="ent-pageFourteenImage"
                />
              </div>
              <div className="ent-pageFourteenMemberContent">
                <div className="ent-pageFourteenMemberName">{member.name}</div>
                <div className="ent-pageFourteenMemberRole">{member.role}</div>
                <p className="ent-pageFourteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <EnterpriseFooter data={data} pageNumber="14" hideLogo={true} />
    </section>
  );
};

export const Page15 = ({ data }: { data: PdfData }) => {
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
    <section className="ent-pdf-page ent-pageFifteen">
      <span className="ent-pageFifteenBlockTopRight" aria-hidden="true" />
      <span className="ent-pageFifteenBlockMidLeft" aria-hidden="true" />

      <div className="ent-pageFifteenBody">
        <div className="ent-pageFifteenIntro">
          <div className="ent-pageFifteenTitle">
            <span className="ent-pageFifteenTitleAccent">THE ACES</span>
            <span className="ent-pageFifteenTitleMain">COUNCIL</span>
          </div>
        </div>

        <div className="ent-pageFifteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="ent-pageFifteenCouncilItem">
              <div className="ent-pageFifteenImageFrame">
                <span
                  className="ent-pageFifteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="ent-pageFifteenImage"
                />
              </div>
              <div className="ent-pageFifteenMemberContent">
                <div className="ent-pageFifteenMemberName">{member.name}</div>
                <div className="ent-pageFifteenMemberRole">{member.role}</div>
                <p className="ent-pageFifteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <EnterpriseFooter data={data} pageNumber="15" hideLogo={true} />
    </section>
  );
};

export const Page16 = ({ data }: { data: PdfData }) => {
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
    <section className="ent-pdf-page ent-pageSixteen">
      <span className="ent-pageSixteenBlockTopRight" aria-hidden="true" />
      <span className="ent-pageSixteenBlockMidLeft" aria-hidden="true" />

      <div className="ent-pageSixteenBody">
        <div className="ent-pageSixteenTitle">
          <span className="ent-pageSixteenTitleAccent">THE ACES</span>
          <span className="ent-pageSixteenTitleMain">COUNCIL</span>
        </div>

        <div className="ent-pageSixteenCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="ent-pageSixteenCouncilItem">
              <div className="ent-pageSixteenImageFrame">
                <span
                  className="ent-pageSixteenImageAccent"
                  aria-hidden="true"
                />
                <img
                  src={member.image}
                  alt={member.name}
                  className="ent-pageSixteenImage"
                />
              </div>
              <div className="ent-pageSixteenMemberContent">
                <div className="ent-pageSixteenMemberName">{member.name}</div>
                <div className="ent-pageSixteenMemberRole">{member.role}</div>
                <p className="ent-pageSixteenMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <EnterpriseFooter data={data} pageNumber="16" hideLogo={true} />
    </section>
  );
};

export const Page17 = ({ data }: { data: PdfData }) => (
  <section className="ent-pdf-page ent-pageSeventeen">
    <div className="ent-pageSeventeenContactCard">
      <div className="ent-pageSeventeenContactImage">
        <img
          src={data?.user?.profilePicture || "/default-avatar.jpg"}
          alt={data?.user?.name || "Contact Person"}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
      <div className="ent-pageSeventeenContactDetails">
        <div className="ent-pageSeventeenContactName">
          {data?.user?.name || "N/A"}
        </div>
        {/* <div className="ent-pageSeventeenContactRole">Associate Principal</div> */}

        <div className="ent-pageSeventeenContactInfoItem">
          <div className="ent-pageSeventeenContactIcon">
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
          <div className="ent-pageSeventeenContactText">
            <div className="ent-pageSeventeenContactLabel">Phone</div>
            <div className="ent-pageSeventeenContactValue">
              {data?.user?.phone || "N/A"}
            </div>
          </div>
        </div>

        <div className="ent-pageSeventeenContactInfoItem">
          <div className="ent-pageSeventeenContactIcon">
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
          <div className="ent-pageSeventeenContactText">
            <div className="ent-pageSeventeenContactLabel">Email</div>
            <div className="ent-pageSeventeenContactValue">
              {data?.user?.email || "N/A"}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const EnterpriseTemplate = forwardRef<HTMLDivElement, EnterpriseTemplateProps>(
  function EnterpriseTemplateInner({ data }, ref) {
    return (
      <div ref={ref} className="ent-pdf-root">
        <Page1Cover data={data} />
        <Page2Header data={data} />
        <Page3Intro data={data} />
        <Page4Highlights data={data} />
        <Page5Bars data={data} />
        <Page6Parameters data={data} />
        <Page7Parameters data={data} />
        <Page8Join data={data} />
        <Page9Placeholder data={data} />
        <Page10 data={data} />
        <Page11 data={data} />
        <Page12 data={data} />
        <Page13 data={data} />
        <Page14 data={data} />
        <Page15 data={data} />
        <Page16 data={data} />
        <Page17 data={data} />
      </div>
    );
  },
);

export {
  Page5Bars as EnterprisePage5Bars,
  Page6Parameters as EnterprisePage6Parameters,
  Page7Parameters as EnterprisePage7Parameters,
};

export default EnterpriseTemplate;
