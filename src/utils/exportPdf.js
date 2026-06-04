import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export async function exportPdfFromElement(element, filename = "document.pdf") {
  if (!element) {
    throw new Error("PDF source element is not available.");
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const waitForImage = async (img) => {
      if (!img) return;

      if (!img.complete) {
        await new Promise((resolve) => {
          const timeout = setTimeout(() => {
            console.warn(`Image load timeout: ${img.src}`);
            resolve();
          }, 10000);

          img.onload = () => {
            clearTimeout(timeout);
            resolve();
          };
          img.onerror = () => {
            clearTimeout(timeout);
            console.warn(`Image load error: ${img.src}`);
            resolve();
          };
        });
      }

      if (typeof img.decode === "function") {
        try {
          await img.decode();
        } catch {
          // Ignore decode failures and let html2canvas use the best available frame.
        }
      }
    };

    const images = Array.from(element.querySelectorAll("img"));
    await Promise.all(images.map(waitForImage));

    // Render each page section separately and stitch them into a single PDF.
    // Prefer direct children so templates export in deterministic page order.
    const pageClassNames = [
      "pdf-page",
      "lead-pdf-page",
      "ent-pdf-page",
      "sus-pdf-page",
    ];
    const directPages = Array.from(element.children).filter((child) => {
      if (!(child instanceof HTMLElement)) return false;
      return pageClassNames.some((className) =>
        child.classList.contains(className),
      );
    });

    const descendantPages = Array.from(
      element.querySelectorAll(
        ".pdf-page, .lead-pdf-page, .ent-pdf-page, .sus-pdf-page",
      ),
    );

    const targets = directPages.length
      ? directPages
      : descendantPages.length
        ? descendantPages
        : [element];

    const pdf = new jsPDF({
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const failedPages = [];
    let renderedPages = 0;

    const waitForImages = async (root) => {
      const nodeImages = Array.from(root.querySelectorAll("img"));
      await Promise.all(nodeImages.map(waitForImage));
    };

    const waitForNextFrame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => resolve());
      });

    const waitForCloneToSettle = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      await waitForNextFrame();
      await waitForNextFrame();
    };

    const renderNodeToCanvas = async (node, scale) => {
      // Use the same A4 dimensions as the preview component
      // A4 at 96dpi = 794px × 1122px (matches PdfPreviewFrame)
      const A4_WIDTH_PX = 794;
      const A4_HEIGHT_PX = 1122;

      // Use the actual node dimensions to preserve spacing
      const nodeRect = node.getBoundingClientRect();
      const width = nodeRect.width || A4_WIDTH_PX;
      const height = nodeRect.height || A4_HEIGHT_PX;

      // Collect link information from the original node before cloning
      const linkInfo = [];
      const links = node.querySelectorAll('a[href^="http"]');

      links.forEach((link) => {
        const rect = link.getBoundingClientRect();
        linkInfo.push({
          href: link.href,
          x: rect.left - nodeRect.left,
          y: rect.top - nodeRect.top,
          width: rect.width,
          height: rect.height,
        });
      });

      const sandbox = document.createElement("div");
      sandbox.style.position = "fixed";
      sandbox.style.left = "0";
      sandbox.style.top = "0";
      sandbox.style.width = `${width}px`;
      sandbox.style.height = `${height}px`;
      sandbox.style.overflow = "hidden";
      sandbox.style.opacity = "0";
      sandbox.style.pointerEvents = "none";
      sandbox.style.zIndex = "-1";
      sandbox.style.background = "#ffffff";

      const clone = node.cloneNode(true);
      clone.style.margin = "0";
      clone.style.transform = "none";
      clone.style.position = "relative";
      clone.style.left = "0";
      clone.style.top = "0";
      // Preserve the original dimensions instead of forcing fixed sizes
      clone.style.width = `${width}px`;
      clone.style.height = `${height}px`;
      // Remove min/max constraints that cause compression
      clone.style.minWidth = "auto";
      clone.style.maxWidth = "none";
      clone.style.minHeight = "auto";
      clone.style.maxHeight = "none";

      sandbox.appendChild(clone);
      document.body.appendChild(sandbox);

      try {
        await waitForImages(clone);
        await waitForCloneToSettle();

        const canvas = await html2canvas(clone, {
          scale,
          useCORS: true,
          allowTaint: false,
          imageTimeout: 15000,
          backgroundColor: "#ffffff",
          width,
          height,
          // Remove windowWidth/windowHeight to let html2canvas use natural dimensions
          x: 0,
          y: 0,
          // Tailwind v4 uses `oklch(...)` for colors; html2canvas can't parse it.
          // Force a safe inherited text color in the cloned DOM.
          onclone: (doc) => {
            const style = doc.createElement("style");
            style.textContent = `
              .pdf-root,.lead-pdf-root,.ent-pdf-root,.sus-pdf-root{color:#000 !important}

              /* Keep contact row alignment consistent between live preview and export clone */
              .pageSeventeenContactInfoItem,
              .lead-pageSeventeenContactInfoItem,
              .ent-pageSeventeenContactInfoItem,
              .sus-pageSeventeenContactInfoItem,
              .sus-pageSixteenContactInfoItem,
              .nonWinnerPageSevenContactInfoItem {
                display: flex !important;
                align-items: flex-start !important;
                gap: 15px !important;
              }

              .pageSeventeenContactIcon,
              .lead-pageSeventeenContactIcon,
              .ent-pageSeventeenContactIcon,
              .sus-pageSeventeenContactIcon,
              .sus-pageSixteenContactIcon,
              .nonWinnerPageSevenContactIcon {
                width: 32px !important;
                height: 32px !important;
                flex-shrink: 0 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                margin-top: 4px !important;
              }

              .pageSeventeenContactText,
              .lead-pageSeventeenContactText,
              .ent-pageSeventeenContactText,
              .sus-pageSeventeenContactText,
              .sus-pageSixteenContactText,
              .nonWinnerPageSevenContactText {
                display: flex !important;
                flex-direction: column !important;
                margin-top: 0 !important;
              }

              .pageSeventeenContactLabel,
              .lead-pageSeventeenContactLabel,
              .ent-pageSeventeenContactLabel,
              .sus-pageSeventeenContactLabel,
              .nonWinnerPageSevenContactLabel {
                line-height: 1.2 !important;
                margin-bottom: 2px !important;
              }

              .pageSeventeenContactValue,
              .lead-pageSeventeenContactValue,
              .ent-pageSeventeenContactValue,
              .sus-pageSeventeenContactValue,
              .nonWinnerPageSevenContactValue {
                line-height: 1.2 !important;
                margin-top: 2px !important;
              }

              /* Page 13 mixes grid rows, pseudo connectors, and absolute blocks.
                 Freeze the clone to the intended geometry before html2canvas snapshots it. */
              .lead-pageThirteen,
              .ent-pageThirteen,
              .sus-pageThirteen {
                position: relative !important;
                overflow: hidden !important;
                background: #ffffff !important;
              }

              .lead-pageThirteen *,
              .ent-pageThirteen *,
              .sus-pageThirteen * {
                box-sizing: border-box !important;
              }

              .lead-pageThirteenBody,
              .ent-pageThirteenBody,
              .sus-pageThirteenBody {
                height: 100% !important;
                position: relative !important;
                padding: 10mm 20mm 18mm 20mm !important;
                display: flex !important;
                flex-direction: column !important;
              }

              .lead-pageThirteenHeading,
              .ent-pageThirteenHeading,
              .sus-pageThirteenHeading,
              .lead-pageThirteenFlow,
              .ent-pageThirteenFlow,
              .sus-pageThirteenFlow,
              .lead-pageThirteenClosing,
              .ent-pageThirteenClosing,
              .sus-pageThirteenClosing {
                position: relative !important;
                z-index: 1 !important;
              }

              .lead-pageThirteenFlow,
              .ent-pageThirteenFlow,
              .sus-pageThirteenFlow {
                display: flex !important;
                flex-direction: column !important;
                gap: 9mm !important;
              }

              .lead-pageThirteenFlow {
                margin-top: 7mm !important;
              }

              .ent-pageThirteenFlow,
              .sus-pageThirteenFlow {
                margin-top: 10mm !important;
              }

              .lead-pageThirteenRow,
              .ent-pageThirteenRow,
              .sus-pageThirteenRow {
                display: flex !important;
                align-items: flex-start !important;
                gap: 9mm !important;
                position: relative !important;
                flex-wrap: nowrap !important;
              }

              .lead-pageThirteenRowOne,
              .ent-pageThirteenRowOne,
              .sus-pageThirteenRowOne {
                align-items: flex-end !important;
              }

              .lead-pageThirteenImageWrap,
              .lead-pageThirteenCard,
              .ent-pageThirteenImageWrap,
              .ent-pageThirteenCard,
              .sus-pageThirteenImageWrap,
              .sus-pageThirteenCard {
                flex: 0 0 calc((100% - 9mm) / 2) !important;
                width: calc((100% - 9mm) / 2) !important;
                min-width: 0 !important;
              }

              .lead-pageThirteenImageWrap,
              .ent-pageThirteenImageWrap,
              .sus-pageThirteenImageWrap {
                height: 55mm !important;
                overflow: hidden !important;
              }

              .lead-pageThirteenImageWrap img,
              .ent-pageThirteenImageWrap img,
              .sus-pageThirteenImageWrap img {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: block !important;
              }

              .lead-pageThirteenCard,
              .ent-pageThirteenCard,
              .sus-pageThirteenCard {
                display: flex !important;
                flex-direction: column !important;
                align-self: stretch !important;
              }

              .lead-pageThirteenCardHeader,
              .ent-pageThirteenCardHeader,
              .sus-pageThirteenCardHeader {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 12px !important;
                min-height: 20mm !important;
                padding: 3mm 5mm 3.4mm !important;
              }

              .lead-pageThirteenCardTitle,
              .ent-pageThirteenCardTitle,
              .sus-pageThirteenCardTitle {
                margin: 0 !important;
                min-width: 0 !important;
              }

              .lead-pageThirteenCardNumber,
              .ent-pageThirteenCardNumber,
              .sus-pageThirteenCardNumber {
                display: block !important;
                flex-shrink: 0 !important;
                line-height: 1 !important;
              }

              .lead-pageThirteenCardNumber {
                padding-bottom: 0 !important;
              }

              .ent-pageThirteenCardNumber,
              .sus-pageThirteenCardNumber {
                padding-bottom: 0.6mm !important;
              }

              .lead-pageThirteenCardText,
              .ent-pageThirteenCardText,
              .sus-pageThirteenCardText {
                margin-top: 3.2mm !important;
              }

              .lead-pageThirteenButton,
              .ent-pageThirteenButton,
              .sus-pageThirteenButton {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                align-self: flex-start !important;
                box-sizing: border-box !important;
              }

              .lead-pageThirteenBlock,
              .ent-pageThirteenBlock,
              .sus-pageThirteenBlock {
                position: absolute !important;
                z-index: 0 !important;
                pointer-events: none !important;
              }

              .lead-pageThirteenClosing,
              .ent-pageThirteenClosing,
              .sus-pageThirteenClosing {
                margin-top: 9mm !important;
              }
              `;
            doc.head.appendChild(style);

            // Convert mm to pixels (50mm = ~189px at 96dpi)
            const profileSize = 189; // 50mm in pixels

            // Force aspect ratio on profile images
            const profileContainers = doc.querySelectorAll(
              ".lead-coverPerson, .ent-coverPerson, .sus-coverPerson",
            );
            profileContainers.forEach((container) => {
              // Force square container
              container.style.width = profileSize + "px";
              container.style.height = profileSize + "px";
              container.style.minWidth = profileSize + "px";
              container.style.minHeight = profileSize + "px";
              container.style.maxWidth = profileSize + "px";
              container.style.maxHeight = profileSize + "px";
              container.style.flexShrink = "0";
              container.style.overflow = "hidden";
              container.style.borderRadius = "50%";
              container.style.position = "relative";

              const img = container.querySelector("img");
              if (img) {
                // Match preview behavior to preserve crop framing in export.
                img.style.width = "100%";
                img.style.height = "100%";
                img.style.minWidth = "0";
                img.style.minHeight = "0";
                img.style.maxWidth = "100%";
                img.style.maxHeight = "100%";
                img.style.objectFit = "cover";
                img.style.objectPosition = "center";
                img.style.display = "block";
                img.style.position = "static";
                img.style.top = "auto";
                img.style.left = "auto";
                img.style.transform = "none";
              }
            });

            // Force proper aspect ratio on all logo images
            const logoContainers = doc.querySelectorAll(
              ".ent-coverLogo, .sus-coverLogo, .lead-coverLogo",
            );
            logoContainers.forEach((container) => {
              const img = container.querySelector("img");
              if (img) {
                // Keep sustainability cover logo geometry aligned with preview.
                const isSustainabilityCoverLogo =
                  container.classList.contains("sus-coverLogo");

                // Force the image to maintain aspect ratio.
                img.style.width = isSustainabilityCoverLogo ? "100%" : "auto";
                img.style.height = isSustainabilityCoverLogo ? "100%" : "auto";
                img.style.maxWidth = "100%";
                img.style.maxHeight = "100%";
                img.style.objectFit = "contain";
                img.style.objectPosition = "left center";
              }
            });
          },
        });

        // Return canvas and link information
        return { canvas, linkInfo };
      } finally {
        sandbox.remove();
      }
    };

    for (let i = 0; i < targets.length; i++) {
      const node = targets[i];

      try {
        let result;
        try {
          result = await renderNodeToCanvas(node, 2);
        } catch {
          // Retry at lower scale
          result = await renderNodeToCanvas(node, 1.35);
        }

        const { canvas, linkInfo } = result;

        if (!canvas.width || !canvas.height) {
          throw new Error(
            `Rendered canvas for page ${i + 1} has invalid size.`,
          );
        }

        let imgData;
        let imgFormat = "JPEG";
        try {
          imgData = canvas.toDataURL("image/jpeg", 0.98);
        } catch {
          // Retry with PNG
          imgData = canvas.toDataURL("image/png");
          imgFormat = "PNG";
        }

        // Since we're forcing exact A4 dimensions in the canvas,
        // we should get a perfect aspect ratio match
        const canvasAspectRatio = canvas.width / canvas.height;
        const pageAspectRatio = pageWidth / pageHeight;

        let renderWidth = pageWidth;
        let renderHeight = pageHeight;

        // Only adjust if there's a significant aspect ratio mismatch
        const aspectRatioDiff = Math.abs(canvasAspectRatio - pageAspectRatio);
        if (aspectRatioDiff > 0.01) {
          if (canvasAspectRatio > pageAspectRatio) {
            renderHeight = pageWidth / canvasAspectRatio;
          } else {
            renderWidth = pageHeight * canvasAspectRatio;
          }
        }

        const x = (pageWidth - renderWidth) / 2;
        const y = (pageHeight - renderHeight) / 2;

        if (renderedPages > 0) pdf.addPage();
        pdf.addImage(imgData, imgFormat, x, y, renderWidth, renderHeight);

        // Add clickable links as PDF annotations using pre-collected link info
        linkInfo.forEach((link) => {
          // Get the original node dimensions for scaling
          const nodeRect = node.getBoundingClientRect();
          const scaleX = renderWidth / nodeRect.width;
          const scaleY = renderHeight / nodeRect.height;

          // Convert pixel coordinates to PDF coordinates (mm)
          const pdfX = x + link.x * scaleX;
          const pdfY = y + link.y * scaleY;
          const pdfWidth = link.width * scaleX;
          const pdfHeight = link.height * scaleY;

          // Add the link annotation
          pdf.link(pdfX, pdfY, pdfWidth, pdfHeight, { url: link.href });
        });

        renderedPages += 1;
      } catch (pageError) {
        console.error(`Failed to render PDF page ${i + 1}.`, pageError);
        failedPages.push(i + 1);
      }
    }

    if (!renderedPages) {
      throw new Error(
        "No PDF pages could be rendered. Check image CORS or template assets.",
      );
    }

    pdf.save(filename);
    return { failedPages };
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}
