import { forwardRef } from "react";
import "../../pdf.css";
import type { PdfData } from "../../PdfDocument";
import { formatEnumLabel } from "../../utils/textFormat";

type NonWinnerTemplateProps = {
  data: PdfData;
};

const NonWinnerFooter = ({ data, pageNumber, hideLogo = true, style }: { data: PdfData; pageNumber: string; hideLogo?: boolean; style?: React.CSSProperties }) => (
  <footer className="pageFooter" style={style}>
    <div className="pageFooterLeft">
      {!hideLogo &&
        (data.logoUrl ? (
          <img
            src={data.logoUrl}
            alt={`${data.company} logo`}
            className={
              data.logoGrayBackground === false ? "no-gray-bg" : "gray-bg"
            }
          />
        ) : (
          <div className="pageFooterLeftPlaceholder">Company Logo</div>
        ))}
    </div>

    <div className="pageFooterRight">
      <div className="pageFooterBrand">
        <div className="pageFooterBrandName">ACES AWARDS</div>
        <div className="pageFooterBrandTagline">
          ASIA CORPORATE EXCELLENCE & SUSTAINABILITY AWARDS
        </div>
      </div>
      <div className="pageFooterDivider" aria-hidden="true" />
      <div className="pageFooterPage">
        <span className="pageFooterPageLabel">page</span>
        <span className="pageFooterPageNumber">{pageNumber}</span>
      </div>
    </div>
  </footer>
);

export const DEFAULT_NON_WINNER_CATEGORY_APPLIED = "Admirable Young Leaders in Asia";
export const DEFAULT_NON_WINNER_PAGE_TWO_TITLE = "THE ACES AWARDS 2025";
export const DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_HEADING = "EXECUTIVE SUMMARY";
export const DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_TEXT = `ACES Awards extends its sincere appreciation to Miss Puteri Maharani Ray of RAY SEPTIANSYAH & PARTNERS for her valued participation in this year’s Admirable Young Leaders in Asia category. Your nomination reflects a strong dedication to professional excellence, ethical leadership, and the empowerment of young professionals within Indonesia’s legal sector. Through your achievements, you have demonstrated a commitment to advancing integrity, innovation, and inclusivity in leadership, making a positive impact on both your organisation and the broader professional community`;
export const DEFAULT_NON_WINNER_EVALUATION_LIST_HEADING = "COMMENDATION";
export const DEFAULT_NON_WINNER_EVALUATION_LIST_ITEMS = [
  "Demonstrated strong leadership grounded in integrity, professionalism, and a commitment to continuous improvement.",
  "Showcased the ability to inspire and mentor young professionals while maintaining a clearfocus on sustainable career growth.",
  "Reflected forward-thinking values through contributions that enhance access to knowledge and professional development in the legal field.",
  "Displayed resilience and adaptability in navigating challenges while upholding high ethical standards and collaborative leadership."
];
export const DEFAULT_NON_WINNER_EVALUATION_MID_HEADING = "RECOMMENDATIONS";
export const DEFAULT_NON_WINNER_EVALUATION_MID_TEXT = "For future nomination cycles, the Council encourages Miss Ray to strengthen her submission by highlighting measurable outcomes that illustrate the impact of her leadership. Presenting quantifiable achievements such as client satisfaction metrics, successful initiatives led, or mentorship outcomes will help demonstrate both strategic influence and tangible results. Emphasising how your leadership contributes to broader societal progress, such as empowerment, diversity, and capacity-building within the profession, will further elevate your standing as a role model among Asia’s next generation of leaders.";
export const DEFAULT_NON_WINNER_EVALUATION_FINAL_HEADING = "REVIEW OUTCOME";
export const DEFAULT_NON_WINNER_EVALUATION_FINAL_TEXT = "Following a detailed review and comparative evaluation by the ACES Awards Council, Miss PuteriMaharani Ray was not selected as a winner in this year’s cycle. The Admirable Young Leaders inAsia category was highly competitive and featured exceptional individuals from across the region. This outcome reflects the Council’s rigorous standards and the calibre of this year’s nominees. The Council warmly encourages your re-nomination in future cycles and recognises your continued dedication to leadership, professionalism, and social responsibility in advancing Indonesia’s legal and business sectors.";

const getCategoryAppliedValue = (data: PdfData) => {
  const evaluationCategory = data.evaluationCategoryApplied?.trim();
  if (evaluationCategory) {
    return evaluationCategory;
  }

  const legacyCategory = data.categoryApplied?.trim();
  if (legacyCategory) {
    return legacyCategory;
  }

  return DEFAULT_NON_WINNER_CATEGORY_APPLIED;
};

export const getNonWinnerPageTwoFallbacks = (data: PdfData) => [
  {
    heading: "INNOVATING FOR A SUSTAINABLE FUTURE",
    subheading: "ACES 2025 AT A GLANCE",
    text:
      data.pageTwoEvaluationOverviewTitle ||
      `The Asia Corporate Excellence & Sustainability (ACES) Awards stands as one of Asia’s foremost platforms celebrating visionary leadership, sustainable enterprise, and responsible corporate growth. Since its inception in 2014, ACES has evolved into the region’s most respected distinction for leadership and sustainability, underpinned by rigorous, research-driven evaluation and an exclusive network of awardees shaping Asia’s future.

      In its 2025 edition, the ACES Secretariat received 827 nominations from 32 countries across more than 40 industries. Each submission underwent meticulous review, interviews, and evaluation — amounting to over 946 hours of assessment, conducted by the independent ACES Council. This depth of process reflects the programme’s unwavering commitment to fairness, credibility, and excellence in recognising Asia’s most outstanding leaders and enterprises.`
  },
  {
    heading: data.pageFiveCriteriaTitle || "INDUSTRY AND GEOGRAPHIC OVERVIEW",
    subheading: "",
    text:
      data.pageFiveCriteriaText ||
      `The 2025 cohort reflects the diversity and dynamism of Asia’s business landscape, spanning technology, finance, energy, manufacturing, social enterprise, and more. Nominations came from emerging ventures to established multinationals, united by a shared pursuit of innovation, impact, and sustainable progress. 
      
      With representation from across the continent and beyond, the ACES Awards continues to serve as a powerful stage where excellence, innovation, and sustainability converge, celebrating leadership that shapes industries and drives positive change.
      
      Each nomination embodies the spirit of progress and purpose, reinforcing the ACES mission: to celebrate leadership that delivers meaningful impact across Asia and beyond.`
  },
  {
    heading: data.pageFiveCriteriaTitle || "INDUSTRY AND GEOGRAPHIC OVERVIEW",
    subheading: "",
    text:
      data.pageFiveCriteriaText ||
      `The 2025 cohort reflects the diversity and dynamism of Asia’s business landscape, spanning technology, finance, energy, manufacturing, social enterprise, and more. Nominations came from emerging ventures to established multinationals, united by a shared pursuit of innovation, impact, and sustainable progress. 
      
      With representation from across the continent and beyond, the ACES Awards continues to serve as a powerful stage where excellence, innovation, and sustainability converge, celebrating leadership that shapes industries and drives positive change.
      
      Each nomination embodies the spirit of progress and purpose, reinforcing the ACES mission: to celebrate leadership that delivers meaningful impact across Asia and beyond.`
  }
];

const formatReportDate = (value?: string) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const day = parsed.getDate();
  const month = parsed.toLocaleString("en-GB", { month: "long" });
  const year = parsed.getFullYear();
  const suffix = (() => {
    if (day >= 11 && day <= 13) return "th";
    switch (day % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  })();

  return `Report Date: ${day}${suffix} ${month} ${year}`;
};

export const NonWinnerCover = ({ data }: { data: PdfData }) => (
  <section
    className="pdf-page cover non-winner-cover"
    style={{
      backgroundImage: "url(/nonwinner-cover-bg.png)",
      backgroundSize: "cover",
      backgroundPosition: "center"
    }}
  >
    <div className="coverYear">
      <span>{data.year.slice(0, 2)}</span>
      <span>{data.year.slice(2)}</span>
    </div>

    <div className="coverFooter">
      <div className="coverFooterRight">
        <div className="coverInfo nonWinnerCoverInfo">
          <div className="coverCompany nonWinnerCoverCompany">{data.name}</div>
          {data.currentDate && (
            <div className="nonWinnerReportDate">{formatReportDate(data.currentDate)}</div>
          )}
        </div>
      </div>
    </div>
  </section>
);

export const NonWinnerPage2 = ({ data }: { data: PdfData }) => (
  <section
    className="pdf-page nonWinnerPageTwo"
    style={{
      backgroundImage: "url(/nonwinner-page2-bg.png)",
      backgroundSize: "cover",
      backgroundPosition: "center"
    }}
  >
    {(() => {
      const pickValue = (value?: string, fallback?: string) => {
        if (!value) return fallback;
        return value.trim().length > 0 ? value : fallback;
      };

      const fallbackSections = [
        {
          heading: "INNOVATING FOR A SUSTAINABLE FUTURE",
          subheading: "ACES 2025 AT A GLANCE",
          text: data.pageTwoEvaluationOverviewTitle || `The Asia Corporate Excellence & Sustainability (ACES) Awards stands as one of Asia’s foremost platforms celebrating visionary leadership, sustainable enterprise, and responsible corporate growth. Since its inception in 2014, ACES has evolved into the region’s most respected distinction for leadership and sustainability, underpinned by rigorous, research-driven evaluation and an exclusivenetwork of awardees shaping Asia’s future. 
          
In its 2025 edition, the ACES Secretariat received 827 nominations from 32 countries across more than 40 industries. Each submission underwent meticulous review, interviews, and evaluation — amounting to over 946 hours of assessment, conducted by the independent ACES Council. This depth of process reflects the programme’ s unwavering commitment to fairness, credibility, and excellence in recognising Asia’s most outstanding leaders and enterprises.`
        },
        {
          heading: "",
          text: data.pageTwoEvaluationOverviewText || "n its 2025 edition, the ACES Secretariat received 827 nominations from 32 countries across more than 40 industries. Each submission underwent meticulous review, interviews, and evaluation — amounting to over 946 hours of assessment, conducted by the independent ACES Council. This depth of process reflects the programme’s unwavering commitment to fairness, credibility, and excellence in recognising Asia’s most outstanding leaders and enterprises."
        },
        {
          heading: data.pageFiveCriteriaTitle || "INDUSTRY AND GEOGRAPHIC OVERVIEW",
          text: data.pageFiveCriteriaText || "The 2025 cohort reflects the diversity and dynamism of Asia’s business landscape, spanning technology, finance, energy, manufacturing, social enterprise, and more. Nominations came from emerging ventures to established multinationals, united by a shared pursuit of innovation, impact, and sustainable progress. With representation from across the continent and beyond, the ACES Awards continues to serve as a powerful stage where excellence, innovation, and sustainability converge, celebrating leadership that shapes industries and drives positive change. Each nomination embodies the spirit of progress and purpose, reinforcing the ACES mission: to celebrate leadership that delivers meaningful impact across Asia and beyond"
        }
      ];

      const normalizedSections = Array.from({ length: 3 }, (_, index) => {
        const source = data.pageTwoSections?.[index];
        const fallback = fallbackSections[index];
        return {
          heading: pickValue(source?.heading, fallback.heading),
          subheading: pickValue(source?.subheading, fallback.subheading),
          text: pickValue(source?.text, fallback.text)
        };
      });

      const [sectionOne, , sectionThree] = normalizedSections;

      return (
        <div className="nonWinnerPageTwoBody">
          <div className="nonWinnerPageTwoTitle">
            <span className="nonWinnerPageTwoTitleAccent">{data.pageTwoTitle || DEFAULT_NON_WINNER_PAGE_TWO_TITLE}</span>
          </div>

          <div className="nonWinnerPageTwoSections">
            <div className="nonWinnerMethodologySection">
              <div className="nonWinnerMethodologyTitle">{sectionOne.heading}</div>
              {sectionOne.subheading && (
                <div className="nonWinnerMethodologySubTitle">{sectionOne.subheading}</div>
              )}
              <p className="nonWinnerMethodologyText nonWinnerMethodologyTextPreWrap">{sectionOne.text}</p>
            </div>


            {sectionThree && (
              <div className="nonWinnerCriteriaSection">
                {sectionThree.heading && (
                  <div className="nonWinnerCriteriaHeader">
                    <div className="nonWinnerCriteriaTitleMain">{sectionThree.heading}</div>
                  </div>
                )}
                <p className="nonWinnerCriteriaText">{sectionThree.text}</p>
              </div>
            )}
          </div>
        </div>
      );
    })()}
    <NonWinnerFooter data={data} pageNumber="02" />
  </section>
);

export const NonWinnerPage3 = ({ data }: { data: PdfData }) => {
  const categoryApplied = getCategoryAppliedValue(data);
  const formattedCategory = formatEnumLabel(categoryApplied);

  const listItems = (() => {
    // Handle evaluationSummaryListItems which might be array, object, or undefined
    let items = data.evaluationSummaryListItems;

    // If it's not an array, try to convert it
    if (!Array.isArray(items)) {
      // If it's an object with numeric keys, convert to array
      if (items && typeof items === 'object') {
        items = Object.values(items);
      } else {
        items = [];
      }
    }

    // Filter out empty items
    const provided = items.filter(item => item && typeof item === 'string' && item.trim().length > 0);

    if (provided && provided.length > 0) {
      return provided;
    }
    return DEFAULT_NON_WINNER_EVALUATION_LIST_ITEMS;
  })();
  return (
    <section className="pdf-page pageThree">
      <div className="nonWinnerPageThreeTitle">
        <span className="nonWinnerPageThreeTitleMain">EVALUATION</span>
        <span className="nonWinnerPageThreeTitleMain">SUMMARY</span>
      </div>
      <span className="nonWinnerPageThreeBlock nonWinnerPageThreeBlockDark" aria-hidden="true" />
      <span className="nonWinnerPageThreeBlock nonWinnerPageThreeBlockDarkRight" aria-hidden="true" />
      <div className="nonWinnerPageThreeBody">
        {formattedCategory && (
          <div className="nonWinnerPageThreeCategoryApplied">
            <span className="nonWinnerPageThreeCategoryLabel">Category Applied:</span>{" "}
            <span>{formattedCategory}</span>
          </div>
        )}
        <div className="nonWinnerPageThreeIntroHeading">
          {data.evaluationSummaryIntroHeading || DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_HEADING}
        </div>

        <p className="nonWinnerPageThreeSectionText">
          {data.evaluationSummaryIntroText || DEFAULT_NON_WINNER_EVALUATION_SUMMARY_INTRO_TEXT}
        </p>
      </div>

      <div className="nonWinnerPageThreeSection">
        <div className="nonWinnerPageThreeListHeading">
          {data.evaluationSummaryListHeading || DEFAULT_NON_WINNER_EVALUATION_LIST_HEADING}
        </div>
        <ul className="nonWinnerPageThreeList">
          {listItems.map((item, index) => (
            <li key={`${item}-${index}`} className="nonWinnerPageThreeListItem">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="nonWinnerPageThreeSection">
        <div className="nonWinnerPageThreeMidHeading">
          {data.evaluationSummaryMidHeading || DEFAULT_NON_WINNER_EVALUATION_MID_HEADING}
        </div>
        <p className="nonWinnerPageThreeSectionText">
          {data.evaluationSummaryMidText || DEFAULT_NON_WINNER_EVALUATION_MID_TEXT}
        </p>
      </div>

      <div className="nonWinnerPageThreeSection">
        <div className="nonWinnerPageThreeFinalHeading">
          {data.evaluationSummaryFinalHeading || DEFAULT_NON_WINNER_EVALUATION_FINAL_HEADING}
        </div>
        <p className="nonWinnerPageThreeSectionText">
          {data.evaluationSummaryFinalText || DEFAULT_NON_WINNER_EVALUATION_FINAL_TEXT}
        </p>
      </div>
      <NonWinnerFooter data={data} pageNumber="03" />
    </section >
  );
};

export const NonWinnerPage4 = ({ data }: { data: PdfData }) => {
  const councilMembers = [
    {
      name: "Hemant Batra",
      role: "Honorary Chairman",
      bio: "Hemant, an international corporate strategist and socio-political activist, advocates for robust legal frameworks that ensure transparency and integrity in global business practices, alongside his commitment to fostering socio-economic progress through informed policy and advocacy.",
      image: "/council-img1.png"
    },
    {
      name: "Dr. Jayanthi Desan",
      role: "ESG Counsel",
      bio: "Dr. Jayanthi, a leading authority on ESG, she advocates for businesses to integrate social and environmental investments alongside economic goals, emphasising their role in fostering long-term success and community well-being.",
      image: "/council-img2.png"
    },
    {
      name: "Luis Bueno Nieto",
      role: "Director",
      bio: "Luis, a seasoned executive with over 20 years of international leadership experience, champions corporate social responsibility and talent development. Currently based in France, he is a dedicated advocate for motivation and team development in global corporations.",
      image: "/council-img3.png"
    }
  ];

  return (
    <section className="pdf-page nonWinnerPageFour">
      <span className="nonWinnerPageFourBlockTopRight" aria-hidden="true" />
      <span className="nonWinnerPageFourBlockMidLeft" aria-hidden="true" />

      <div className="nonWinnerPageFourBody">
        <div className="nonWinnerPageFourIntro">
          <div className="nonWinnerPageFourTitle">
            <span className="nonWinnerPageFourTitleAccent">THE ACES</span>
            <span className="nonWinnerPageFourTitleMain">COUNCIL</span>
          </div>
          <p className="nonWinnerPageFourText">
            The ACES Awards is governed by the ACES Council comprising board of directors, subject matter experts,
            leading industrialists, and is supported by a team of experts in academia, sustainability, and public policy.
          </p>
        </div>

        <div className="nonWinnerPageFourCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="nonWinnerPageFourCouncilItem">
              <div className="nonWinnerPageFourImageFrame">
                <span className="nonWinnerPageFourImageAccent" aria-hidden="true" />
                <img src={member.image} alt={member.name} className="nonWinnerPageFourImage" />
              </div>
              <div className="nonWinnerPageFourMemberContent">
                <div className="nonWinnerPageFourMemberName">{member.name}</div>
                <div className="nonWinnerPageFourMemberRole">{member.role}</div>
                <p className="nonWinnerPageFourMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <NonWinnerFooter data={data} pageNumber="4" hideLogo={true} />
    </section>
  );
};

export const NonWinnerPage5 = ({ data }: { data: PdfData }) => {
  const councilMembers = [
    {
      name: "Susanna Posada",
      role: "Advisor",
      bio: "Susana, a highly sought-after ESG authority renowned in Europe, excels in elevating sustainability and communication. She works transversally across company areas, integrating sustainability into business strategy as a lever for competitiveness and innovation.",
      image: "/council-img4.png"
    },
    {
      name: "Freddy Ager",
      role: "Head of Research",
      bio: "Freddy is an expert in sustainability, EHS, and public policy. As an approved DOSHS OSH Advisor, he drives sustainable growth through research and strategic alliances. He holds a postgraduate degree in Occupational Safety and Health from Jomo Kenyatta University.",
      image: "/council-img5.png"
    },
    {
      name: "Nashdev Singh",
      role: "Project Director",
      bio: "Nashdev, an Associate Principal with MORS Group, has a diverse background in event production and business development. Advocating for inclusivity, diversity, and equality, he highlights corporations that implement progressive human resource policies and genuine employee care.",
      image: "/council-img6.png"
    },
    {
      name: "Dr. Janak Preet",
      role: "Commitee",
      bio: "Janak excels in transforming ESG innovation into business success. With a Ph.D. in Chemical Engineering specialising in renewable energy, her expertise spans hydrogen energy, CCUS, carbon mitigation, GHG accounting, and climate change policy. She drives ESG adoption across the region.",
      image: "/council-img7.png"
    }
  ];

  return (
    <section className="pdf-page nonWinnerPageFive">
      <span className="nonWinnerPageFiveBlockTopRight" aria-hidden="true" />
      <span className="nonWinnerPageFiveBlockMidLeft" aria-hidden="true" />

      <div className="nonWinnerPageFiveBody">
        <div className="nonWinnerPageFiveIntro">
          <div className="nonWinnerPageFiveTitle">
            <span className="nonWinnerPageFiveTitleAccent">THE ACES</span>
            <span className="nonWinnerPageFiveTitleMain">COUNCIL</span>
          </div>
        </div>

        <div className="nonWinnerPageFiveCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="nonWinnerPageFiveCouncilItem">
              <div className="nonWinnerPageFiveImageFrame">
                <span className="nonWinnerPageFiveImageAccent" aria-hidden="true" />
                <img src={member.image} alt={member.name} className="nonWinnerPageFiveImage" />
              </div>
              <div className="nonWinnerPageFiveMemberContent">
                <div className="nonWinnerPageFiveMemberName">{member.name}</div>
                <div className="nonWinnerPageFiveMemberRole">{member.role}</div>
                <p className="nonWinnerPageFiveMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <NonWinnerFooter data={data} pageNumber="5" hideLogo={true} />
    </section>
  );
};

export const NonWinnerPage6 = ({ data }: { data: PdfData }) => {
  const councilMembers = [
    {
      name: "Maverick Ling",
      role: "Commitee",
      bio: "Maverick brings nearly two decades of experience in technology transformation and enterprise growth. Known for strategic foresight and commercial discipline, he has helped organisations redesign operating models through digital innovation. At ACES, he challenges leaders to build resilient, adaptive institutions.",
      image: "/council-img8.png"
    },
    {
      name: "Benson Timothy",
      role: "Committee",
      bio: "Benson, a physicist and Research Consultant at ACES Institute, is known for his analytical prowess. He has conducted numerous research projects for Kenyan institutes, demonstrating a strong passion for data analysis and evidence-based decision-making.",
      image: "/council-img9.png"
    },
    {
      name: "Joyee Leong",
      role: "Commitee",
      bio: "Joyee is a sustainability consultant with a BSc in Chemical Engineering, advising listed companies and large SMEs across sectors. Her expertise includes sustainability reporting (Bursa, GRI, ISSB), carbon assessments, materiality analysis, and board governance aligned with MCCG. She brings data-driven insights to ensure fair, credible sustainability evaluations.",
      image: "/council-img10.png"
    }
  ];

  return (
    <section className="pdf-page nonWinnerPageSix">
      <span className="nonWinnerPageSixBlockTopRight" aria-hidden="true" />
      <span className="nonWinnerPageSixBlockMidLeft" aria-hidden="true" />

      <div className="nonWinnerPageSixBody">
        <div className="nonWinnerPageSixTitle">
          <span className="nonWinnerPageSixTitleAccent">THE ACES</span>
          <span className="nonWinnerPageSixTitleMain">COUNCIL</span>
        </div>

        <div className="nonWinnerPageSixCouncilList">
          {councilMembers.map((member) => (
            <article key={member.name} className="nonWinnerPageSixCouncilItem">
              <div className="nonWinnerPageSixImageFrame">
                <span className="nonWinnerPageSixImageAccent" aria-hidden="true" />
                <img src={member.image} alt={member.name} className="nonWinnerPageSixImage" />
              </div>
              <div className="nonWinnerPageSixMemberContent">
                <div className="nonWinnerPageSixMemberName">{member.name}</div>
                <div className="nonWinnerPageSixMemberRole">{member.role}</div>
                <p className="nonWinnerPageSixMemberBio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <NonWinnerFooter data={data} pageNumber="6" hideLogo={true} />
    </section>
  );
};

export const NonWinnerPage7 = ({ data }: { data: PdfData }) => (
  <section className="pdf-page nonWinnerPageSeven">
    <div className="nonWinnerPageSevenContactCard">
      <div className="nonWinnerPageSevenContactImage">
        <img
          src={data?.user?.profilePicture || "/default-avatar.jpg"}
          alt={data?.user?.name || "Contact Person"}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />

      </div>
      <div className="nonWinnerPageSevenContactDetails">
        <div className="nonWinnerPageSevenContactName">{data?.user?.name || "N/A"}</div>
        {/* <div className="nonWinnerPageSevenContactRole">Associate Principal</div> */}

        <div className="nonWinnerPageSevenContactInfoItem">
          <div className="nonWinnerPageSevenContactIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 16.92V19.92C22.0011 20.1986 21.9441 20.4742 21.8325 20.7294C21.7209 20.9846 21.5573 21.2137 21.3521 21.4019C21.1468 21.5902 20.9046 21.7336 20.6418 21.8227C20.3789 21.9118 20.1014 21.9446 19.827 21.919C16.7777 21.5877 13.8552 20.5404 11.31 18.87C8.95604 17.3638 6.94635 15.3541 5.44001 13C3.76356 10.4437 2.71617 7.5256 2.38001 4.47998C2.35423 4.20491 2.38712 3.92671 2.47648 3.66324C2.56585 3.39977 2.70966 3.15696 2.89849 2.95101C3.08732 2.74507 3.31682 2.58079 3.57199 2.46903C3.82716 2.35728 4.10214 2.30058 4.38001 2.30005H7.38001C7.86475 2.2961 8.33306 2.47192 8.6948 2.79373C9.05655 3.11554 9.28822 3.56247 9.34501 4.04705C9.45107 5.09337 9.68968 6.12175 10.05 7.10005C10.1633 7.40424 10.1872 7.73444 10.1192 8.05206C10.0512 8.36968 9.89417 8.66162 9.66601 8.89405L8.35601 10.2C9.84654 12.8732 12.0084 15.068 14.659 16.5871L15.939 15.307C16.1687 15.0817 16.4571 14.9271 16.7709 14.861C17.0847 14.7949 17.4111 14.8199 17.712 14.9331C18.6684 15.2896 19.6748 15.5259 20.7 15.6311C21.1912 15.6895 21.6433 15.9288 22.0051 16.2581C22.3668 16.5874 22.5407 17.0694 22.5 17.56V16.92H22Z" fill="white" />
            </svg>
          </div>
          <div className="nonWinnerPageSevenContactText">
            <div className="nonWinnerPageSevenContactLabel">Phone</div>
            <div className="nonWinnerPageSevenContactValue">{data?.user?.phone || "N/A"}</div>
          </div>
        </div>

        <div className="nonWinnerPageSevenContactInfoItem">
          <div className="nonWinnerPageSevenContactIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 6L12 13L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="nonWinnerPageSevenContactText">
            <div className="nonWinnerPageSevenContactLabel">Email</div>
            <div className="nonWinnerPageSevenContactValue">{data?.user?.email || "N/A"}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const NonWinnerTemplate = forwardRef<HTMLDivElement, NonWinnerTemplateProps>(
  function NonWinnerTemplate({ data }, ref) {
    return (
      <div ref={ref} className="pdf-root non-winner-template">
        <NonWinnerCover data={data} />
        <NonWinnerPage2 data={data} />
        <NonWinnerPage3 data={data} />
        <NonWinnerPage4 data={data} />
        <NonWinnerPage5 data={data} />
        <NonWinnerPage6 data={data} />
        <NonWinnerPage7 data={data} />
      </div>
    );
  },
);

export default NonWinnerTemplate;
