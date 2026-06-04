import type { PdfData } from '../PdfDocument';

type PdfFooterProps = {
  data: PdfData;
  pageNumber: string;
  hideLogo?: boolean;
};

const PdfFooter = ({ data, pageNumber, hideLogo = false, style }: PdfFooterProps & { style?: React.CSSProperties }) => (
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
          ASIA CORPORATE EXCELLENCE &amp; SUSTAINABILITY AWARDS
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

export default PdfFooter;
