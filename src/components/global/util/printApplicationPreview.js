import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

/**
 * The deployed static server returns pdf.worker.min.mjs as
 * application/octet-stream, so a module Worker and a dynamic import of that
 * URL both fail and every attachment hits the print error. Fetch the script
 * (MIME is ignored for the body) and hand PDF.js a blob URL with a JavaScript
 * type, which Chrome will run as a module worker.
 */
let pdfWorkerReady;

const ensurePdfWorker = () => {
  if (pdfjs.GlobalWorkerOptions.workerSrc?.startsWith('blob:')) {
    return Promise.resolve();
  }
  if (!pdfWorkerReady) {
    const workerUrl = `${process.env.PUBLIC_URL || ''}/pdf.worker.min.mjs`;
    pdfWorkerReady = fetch(workerUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error('PDF worker script could not be downloaded.');
        }
        return response.text();
      })
      .then((source) => {
        if (!source.includes('WorkerMessageHandler')) {
          throw new Error('PDF worker script was not returned by the server.');
        }
        const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
        pdfjs.GlobalWorkerOptions.workerSrc = blobUrl;
      })
      .catch((error) => {
        pdfWorkerReady = null;
        throw error;
      });
  }
  return pdfWorkerReady;
};

const PRINT_STYLES = `
  @page {
    size: A4;
    margin: 14mm 13mm 17mm;
    @bottom-left {
      content: "Controller of Certifying Authorities (CCA), MeitY";
      font: 8pt Arial, Helvetica, sans-serif;
      color: #555;
    }
    @bottom-right {
      content: "Page " counter(page) " of " counter(pages);
      font: 8pt Arial, Helvetica, sans-serif;
      color: #555;
    }
  }
  * { box-sizing: border-box; }
  body {
    font-family: 'Noto Sans', 'Noto Sans Devanagari', Arial, Helvetica, sans-serif;
    font-size: 9.5pt;
    line-height: 1.4;
    color: #1a1a1a;
    margin: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  h1, h2, h3, p { margin: 0; }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 10px;
    border-bottom: 2pt solid #8a1a2d;
  }
  .brand img { height: 52px; width: auto; flex: 0 0 auto; }
  .brand-text { flex: 1 1 auto; }
  .brand-office { font-size: 13pt; font-weight: 700; color: #8a1a2d; line-height: 1.3; }
  .brand-line { font-size: 8.5pt; color: #444; }

  .doc-title { text-align: center; margin: 16px 0 14px; }
  .doc-title h1 { font-size: 15pt; line-height: 1.3; }
  .doc-title p { font-size: 10pt; color: #333; margin-top: 3px; }

  .meta { display: flex; border: 0.75pt solid #cfc4c4; margin-bottom: 6px; }
  .meta div { flex: 1 1 0; padding: 6px 10px; overflow-wrap: anywhere; }
  .meta div + div { border-left: 0.75pt solid #cfc4c4; }
  .meta span { display: block; font-size: 8pt; color: #555; }
  .meta b { font-size: 9.5pt; }

  .section-title {
    font-size: 10.5pt;
    font-weight: 700;
    color: #8a1a2d;
    background: #f8f0f1;
    border: 0.75pt solid #cfc4c4;
    margin-top: 12px;
    padding: 5px 10px;
    break-inside: avoid;
    break-after: avoid;
  }
  .sub-title {
    font-size: 9.5pt;
    font-weight: 700;
    border: 0.75pt solid #cfc4c4;
    margin-top: -0.75pt;
    padding: 5px 10px;
    break-inside: avoid;
    break-after: avoid;
  }
  .row {
    display: flex;
    border: 0.75pt solid #cfc4c4;
    margin-top: -0.75pt;
    break-inside: avoid;
  }
  .row > div { padding: 4px 10px; overflow-wrap: anywhere; }
  .row > .label { flex: 0 0 42%; color: #444; border-right: 0.75pt solid #cfc4c4; }
  .row > .value { flex: 1 1 0; font-weight: 600; white-space: pre-line; }
  .row > .value.empty { font-weight: 400; color: #777; }
  .row.titled { margin-top: 12px; }
  .row.titled + .row.titled { margin-top: -0.75pt; }
  .row.titled > .label { font-weight: 700; color: #8a1a2d; background: #f8f0f1; }

  .annexure-ref { font-weight: 400; color: #8a1a2d; }
  .value > .annexure-ref:not(:first-child)::before { content: " — "; white-space: pre; }

  table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th, td {
    border: 0.75pt solid #cfc4c4;
    padding: 4px 6px;
    text-align: left;
    vertical-align: top;
    overflow-wrap: break-word;
  }
  th { background: #f6f3f3; font-weight: 700; }
  .section-title + table { margin-top: -0.75pt; }
  td.num { width: 24mm; white-space: nowrap; }
  td.pages { width: 58mm; }

  .text { margin-top: 8px; text-align: justify; break-inside: avoid; }
  .section-title + .text { margin-top: -0.75pt; padding: 6px 10px; border: 0.75pt solid #cfc4c4; }
  .note-box {
    margin-top: 12px;
    padding: 7px 10px;
    border: 0.75pt solid #cfc4c4;
    white-space: pre-line;
    break-inside: avoid;
  }

  .print-choice-group { display: flex; flex-wrap: wrap; gap: 2px 22px; }
  .print-choice { white-space: nowrap; font-weight: 400; color: #555; }
  .print-choice.selected { font-weight: 700; color: #1a1a1a; }
  .print-choice .mark { font-family: "Segoe UI Symbol", "Arial Unicode MS", "DejaVu Sans", sans-serif; }

  .doc-page { break-before: page; break-inside: avoid; }
  .doc-head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 5px;
    margin-bottom: 8px;
    border-bottom: 1pt solid #8a1a2d;
    font-size: 9pt;
  }
  .doc-head b { color: #8a1a2d; }
  .doc-head span { color: #555; white-space: nowrap; }
  .doc-page img {
    display: block;
    margin: 0 auto;
    max-width: 100%;
    max-height: 246mm;
    border: 0.75pt solid #ccc;
  }
  .note { color: #555; font-style: italic; }
  .error { color: #b00020; }
`;

const cleanChoiceLabel = (text) =>
  String(text || '')
    .replace(/[✓✔☑☒●○◻◼]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const isChoiceChecked = (item) => {
  if (item.classList?.contains('Mui-checked')) {
    return true;
  }
  if (item.querySelector?.('.Mui-checked, .MuiRadio-root.Mui-checked, .MuiCheckbox-root.Mui-checked')) {
    return true;
  }
  const input = item.querySelector?.('input[type="radio"], input[type="checkbox"]');
  if (input) {
    if (input.checked || input.getAttribute('checked') !== null) {
      return true;
    }
  }
  return false;
};

const buildPrintChoiceGroup = (items, { radio = true } = {}) => {
  const wrapper = document.createElement('div');
  wrapper.className = 'print-choice-group';
  items.forEach((item) => {
    const checked = isChoiceChecked(item);
    const labelNode = item.querySelector?.('.MuiFormControlLabel-label') || item;
    const label = cleanChoiceLabel(labelNode?.textContent || '');
    if (!label) {
      return;
    }
    const span = document.createElement('span');
    span.className = `print-choice${checked ? ' selected' : ''}`;
    const mark = document.createElement('span');
    mark.className = 'mark';
    mark.textContent = radio ? (checked ? '●' : '○') : checked ? '☑' : '☐';
    span.appendChild(mark);
    span.appendChild(document.createTextNode(` ${label}`));
    wrapper.appendChild(span);
  });
  return wrapper;
};

/** Replace MUI radios/checkboxes with print-safe ○/● (or ☐/☑) text so PDF print is readable. */
const normalizeChoicesForPrint = (root) => {
  root.querySelectorAll('.MuiRadioGroup-root').forEach((group) => {
    const items = Array.from(group.querySelectorAll('.MuiFormControlLabel-root'));
    if (!items.length) {
      return;
    }
    const replacement = buildPrintChoiceGroup(items, { radio: true });
    if (replacement.childNodes.length) {
      group.replaceWith(replacement);
    }
  });

  // Any remaining standalone radio/checkbox labels (not already replaced)
  root.querySelectorAll('.MuiFormControlLabel-root').forEach((item) => {
    const hasRadio = !!item.querySelector('.MuiRadio-root, input[type="radio"]');
    const hasCheckbox = !!item.querySelector('.MuiCheckbox-root, input[type="checkbox"]');
    if (!hasRadio && !hasCheckbox) {
      return;
    }
    const replacement = buildPrintChoiceGroup([item], { radio: hasRadio && !hasCheckbox });
    if (replacement.childNodes.length) {
      item.replaceWith(replacement.firstChild);
    }
  });
};

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const CCA_PRINT_TITLE = 'Licensing of Certifying Authorities and Dashboard for DSCs';

const loadLogoDataUrl = async (fileName) => {
  try {
    const response = await fetch(`${process.env.PUBLIC_URL || ''}/images/${fileName}`);
    if (!response.ok) {
      return '';
    }
    return await blobToDataUrl(await response.blob());
  } catch (error) {
    console.error('Failed to load logo for print:', fileName, error);
    return '';
  }
};

/** Upload names such as "panCardDocument" read as "PAN Card Document" in print. */
const readableDocumentTitle = (title) => {
  const text = String(title || '').trim();
  if (text === 'CPSDocument') {
    return 'Certification Practice Statement (CPS)';
  }
  if (!/^[A-Za-z]+$/.test(text) || !/[a-z][A-Z]/.test(text)) {
    return text;
  }
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .replace(/^./, (letter) => letter.toUpperCase())
    .replace(/\b(Pan|Id)\b/g, (word) => word.toUpperCase());
};

const tidyText = (value) => String(value || '').replace(/\s+/g, ' ').trim();

/** Labels lose the form's mandatory "*" and closing ":", which mean nothing on paper. */
const labelText = (value) =>
  tidyText(tidyText(value).replace(/\*/g, '').replace(/\s+:/g, ':')).replace(/[\s:]+$/, '');

const make = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
};

const withLineBreaks = (node) => {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  return copy.textContent
    .split('\n')
    .map(tidyText)
    .filter(Boolean)
    .join('\n');
};

/**
 * Turn the preview markup (nested MUI grids) into a plain print layout:
 * section titles, bordered label/value rows, tables and paragraphs.
 * Anything it does not recognise is still printed as a paragraph.
 */
const buildPrintLayout = (root, docs) => {
  const annexureById = new Map(docs.map((doc, index) => [doc.appDocId, index + 1]));
  const out = make('div');
  const formTitles = [];
  let documentRow = 0;

  const annexureRefs = (nodes) => {
    const ids = [];
    nodes.forEach((node) => {
      [node, ...node.querySelectorAll('[data-app-doc-id]')].forEach((el) => {
        const id = el.getAttribute('data-app-doc-id');
        if (annexureById.has(id) && !ids.includes(id)) {
          ids.push(id);
        }
      });
    });
    return ids.map((id) => make('span', 'annexure-ref', `Attached, see Annexure ${annexureById.get(id)}`));
  };

  const addRow = (label, valueNodes, { titled = false, text, refsFrom = valueNodes } = {}) => {
    const row = make('div', titled ? 'row titled' : 'row');
    const value = make('div', 'value');
    const choices = valueNodes.map((node) => node.querySelector('.print-choice-group')).find(Boolean);
    if (choices) {
      value.appendChild(choices.cloneNode(true));
    } else {
      const lines = [];
      valueNodes.forEach((node) => {
        const parts = Array.from(node.querySelectorAll('.MuiTypography-root')).map((el) => tidyText(el.textContent));
        const whole = tidyText(node.textContent);
        const partsAreComplete = parts.join('').replace(/\s/g, '') === whole.replace(/\s/g, '');
        lines.push(...(partsAreComplete ? parts : [whole]));
      });
      const content = text ?? lines.filter((line) => line && line !== 'N/A').join('\n');
      if (content) {
        value.appendChild(make('span', '', content));
      }
    }
    value.append(...annexureRefs(refsFrom));
    if (!value.childNodes.length) {
      value.classList.add('empty');
      value.textContent = '—';
    }
    row.append(make('div', 'label', label), value);
    out.appendChild(row);
  };

  const addHeading = (node) => {
    // "Whether ... is enclosed : Y" is an answer, not a section title
    const answer = tidyText(node.textContent).match(/^(.*\S)\s*:\s*(Y|N)$/);
    if (answer) {
      addRow(labelText(answer[1]), [], {
        titled: true,
        text: answer[2] === 'Y' ? 'Yes' : 'No',
        refsFrom: [node],
      });
      return;
    }
    const text = labelText(node.textContent);
    const isSub = /^[A-Z]\.\s|^\d+\. Details of Partners/.test(text);
    out.appendChild(make(isSub ? 'h3' : 'h2', isSub ? 'sub-title' : 'section-title', text));
  };

  const addTable = (source) => {
    const table = make('table');
    source.querySelectorAll('tr').forEach((sourceRow) => {
      const inHead = !!sourceRow.closest('thead');
      const parent = table.querySelector(inHead ? 'thead' : 'tbody') || table.appendChild(make(inHead ? 'thead' : 'tbody'));
      const row = parent.appendChild(make('tr'));
      Array.from(sourceRow.cells).forEach((sourceCell) => {
        const cell = row.appendChild(make(inHead ? 'th' : 'td', '', tidyText(sourceCell.textContent)));
        cell.colSpan = sourceCell.colSpan;
        cell.append(...annexureRefs([sourceCell]));
      });
    });
    out.appendChild(table);
  };

  const addText = (node) => {
    const isHeading = node.classList.contains('MuiTypography-h6');
    const text = withLineBreaks(node);
    if (/^Note\b/i.test(text)) {
      out.appendChild(make('div', 'note-box', text));
    } else if (isHeading || (/:$/.test(text) && node.querySelector('b') && text.length < 60)) {
      addHeading(node);
    } else {
      out.appendChild(make('p', 'text', text));
    }
  };

  const hasContent = (node) =>
    !!tidyText(node.textContent) ||
    node.hasAttribute('data-app-doc-id') ||
    !!node.querySelector('[data-app-doc-id]');

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = tidyText(node.textContent);
      if (text) {
        out.appendChild(make('p', 'text', text));
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || !hasContent(node)) {
      return;
    }
    if (node.tagName === 'TABLE') {
      addTable(node);
      return;
    }
    if (node.classList.contains('MuiTypography-h4')) {
      formTitles.push(tidyText(node.textContent));
      return;
    }
    if (node.classList.contains('MuiTypography-root')) {
      addText(node);
      return;
    }
    if (node.classList.contains('print-choice-group')) {
      out.appendChild(node.cloneNode(true));
      return;
    }

    const children = Array.from(node.children);
    const [first, ...rest] = children;

    // One uploaded document per line under "Document"
    if (node.hasAttribute('data-app-doc-id') && node.classList.contains('MuiGrid-container')) {
      documentRow += 1;
      const title = readableDocumentTitle(node.getAttribute('data-doc-title'));
      addRow(`${documentRow}. ${title}`, [], { refsFrom: [node] });
      return;
    }

    const isFieldGrid =
      node.classList.contains('MuiGrid-container') &&
      rest.length > 0 &&
      children.every((child) => child.classList.contains('MuiGrid-item')) &&
      !!first.querySelector('.MuiTypography-root') &&
      !first.querySelector('.MuiGrid-root') &&
      !rest.some((child) => child.querySelector('table, .MuiTypography-h6'));
    const isHeadingLine =
      children.length === 2 &&
      first.classList.contains('MuiTypography-h6') &&
      rest[0].classList.contains('MuiTypography-body1');
    if (isFieldGrid || isHeadingLine) {
      const titled = isHeadingLine || !!first.querySelector('.MuiTypography-h6');
      addRow(labelText(first.textContent), rest, { titled });
      return;
    }

    node.childNodes.forEach(walk);
  };

  root.childNodes.forEach(walk);
  return { html: out.innerHTML, formTitles };
};

const waitForImages = (doc) => {
  const images = Array.from(doc.images || []);
  return Promise.all(
    images.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => resolve();
        })
    )
  );
};

const collectDocuments = (root) => {
  const nodes = root.querySelectorAll('[data-app-doc-id]');
  const seen = new Set();
  const docs = [];
  nodes.forEach((node) => {
    const id = node.getAttribute('data-app-doc-id');
    if (!id || seen.has(id)) {
      return;
    }
    seen.add(id);
    docs.push({
      appDocId: id,
      documentTitle: node.getAttribute('data-doc-title') || id,
    });
  });
  return docs;
};

const fileNameFromDisposition = (header) => {
  const value = String(header || '');
  const match = value.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
  const raw = match?.[1] || match?.[2] || '';
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return String(raw).trim();
  }
};

const sniffDocumentKind = async (blob, declaredType, fileName) => {
  const type = String(declaredType || blob.type || '').toLowerCase();
  const name = String(fileName || '').toLowerCase();
  if (type.startsWith('image/')) {
    return type;
  }
  if (type.includes('pdf') || name.endsWith('.pdf')) {
    return 'application/pdf';
  }
  if (name.endsWith('.png')) return 'image/png';
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg';
  if (name.endsWith('.gif')) return 'image/gif';
  if (name.endsWith('.webp')) return 'image/webp';

  const header = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const signature = String.fromCharCode(...header.slice(0, 5));
  if (signature.startsWith('%PDF')) return 'application/pdf';
  if (header[0] === 0x89 && header[1] === 0x50) return 'image/png';
  if (header[0] === 0xff && header[1] === 0xd8) return 'image/jpeg';
  if (signature.startsWith('GIF8')) return 'image/gif';
  return type || 'application/octet-stream';
};

const renderPdfPages = async (blob) => {
  await ensurePdfWorker();
  const data = new Uint8Array(await blob.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  try {
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 1500 / Math.max(baseViewport.width, 1));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { alpha: false });
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      await page.render({ canvasContext: context, viewport }).promise;
      pages.push(canvas.toDataURL('image/jpeg', 0.82));
      page.cleanup?.();
    }
  } finally {
    await pdf.destroy().catch(() => {});
  }
  return pages;
};

const attachmentPage = (heading, title, side, body) =>
  `<div class="doc-page"><div class="doc-head"><div><b>${heading}</b> &nbsp; ${title}</div><span>${side}</span></div>${body}</div>`;

const buildAttachmentHtml = async (docs, fetchFile) => {
  if (!docs.length) {
    return '<h2 class="section-title">List of Annexures</h2><p class="text">No attached documents found on this application.</p>';
  }

  const rows = [];
  const parts = [];
  for (const [index, doc] of docs.entries()) {
    const title = escapeHtml(readableDocumentTitle(doc.documentTitle));
    const heading = `Annexure ${index + 1}`;
    let pageCount;
    try {
      const response = await fetchFile(doc.appDocId);
      const headerType = response.headers?.['content-type'] || response.data?.type || '';
      const contentType = String(headerType).split(';')[0].trim();
      const blob =
        response.data instanceof Blob
          ? response.data
          : new Blob([response.data], { type: contentType || 'application/octet-stream' });
      const fileName = fileNameFromDisposition(response.headers?.['content-disposition']);
      const type = await sniffDocumentKind(blob, blob.type || contentType, fileName);

      if (type.startsWith('image/')) {
        const dataUrl = await blobToDataUrl(blob);
        parts.push(attachmentPage(heading, title, '', `<img src="${dataUrl}" alt="${title}" />`));
        pageCount = 1;
      } else if (type === 'application/pdf' || type.includes('pdf')) {
        const pages = await renderPdfPages(blob);
        if (!pages.length) {
          parts.push(attachmentPage(heading, title, '', '<p class="note">PDF had no printable pages.</p>'));
        } else {
          pages.forEach((src, pageIndex) => {
            parts.push(
              attachmentPage(
                heading,
                title,
                `Page ${pageIndex + 1} of ${pages.length}`,
                `<img src="${src}" alt="${title} page ${pageIndex + 1}" />`
              )
            );
          });
        }
        pageCount = pages.length;
      } else {
        // The list of annexures carries the message, so no near-empty page is printed
        rows.push([
          heading,
          title,
          `<span class="note">File type "${escapeHtml(type || 'unknown')}" cannot be printed here. Download it from the portal.</span>`,
        ]);
        continue;
      }
      rows.push([heading, title, String(pageCount)]);
    } catch (error) {
      console.error('Failed to include attachment in print:', doc, error);
      rows.push([heading, title, '<span class="error">Could not load this attachment for printing.</span>']);
    }
  }

  const listHtml = rows
    .map(([heading, title, pages]) => `<tr><td class="num">${heading}</td><td>${title}</td><td class="pages">${pages}</td></tr>`)
    .join('');
  return `<h2 class="section-title">List of Annexures</h2>
  <table><thead><tr><th>Annexure</th><th>Document</th><th>Pages</th></tr></thead><tbody>${listHtml}</tbody></table>
  ${parts.join('')}`;
};

/**
 * Print the application preview dialog content via the browser print dialog.
 * @param {object} options
 * @param {HTMLElement|null|undefined} options.contentElement dialog content root
 * @param {(appDocId: string) => Promise<any>} options.fetchFile viewFile API
 * @param {string} [options.userName]
 * @param {string} [options.title]
 */
const printApplicationPreview = async ({
  contentElement,
  fetchFile,
  userName = '',
  title = 'Application Form Preview',
} = {}) => {
  if (!contentElement) {
    throw new Error('Preview content is not available yet.');
  }

  const printRoot =
    contentElement.querySelector('[data-print-root="application-preview"]') || contentElement;

  const loadingText = (printRoot.textContent || '').trim().toLowerCase();
  if (!loadingText || loadingText === 'no data available') {
    throw new Error('Application details are still loading or unavailable.');
  }

  const clone = printRoot.cloneNode(true);
  clone.querySelectorAll('[data-print-hide], button, svg').forEach((el) => el.remove());
  normalizeChoicesForPrint(clone);

  const docs = collectDocuments(printRoot);
  const { html: fieldsHtml, formTitles } = buildPrintLayout(clone, docs);
  const [attachmentsHtml, emblemDataUrl, logoDataUrl] = await Promise.all([
    buildAttachmentHtml(docs, fetchFile),
    loadLogoDataUrl('emblem.png'),
    loadLogoDataUrl('ccalogo.png'),
  ]);
  const emblemHtml = emblemDataUrl ? `<img src="${emblemDataUrl}" alt="State Emblem of India" />` : '';
  const logoHtml = logoDataUrl ? `<img src="${logoDataUrl}" alt="CCA Logo" />` : '';
  const printedOn = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const metaHtml = [
    userName ? ['Applicant', userName] : null,
    ['Printed on', printedOn],
    ['Annexures', docs.length],
  ]
    .filter(Boolean)
    .map(([label, value]) => `<div><span>${label}</span><b>${escapeHtml(value)}</b></div>`)
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="brand">
    ${emblemHtml}
    <div class="brand-text">
      <div class="brand-office">Controller of Certifying Authorities</div>
      <div class="brand-line">Ministry of Electronics and Information Technology, Government of India</div>
      <div class="brand-line">${escapeHtml(CCA_PRINT_TITLE)}</div>
    </div>
    ${logoHtml}
  </div>
  <div class="doc-title">
    <h1>${escapeHtml(title)}</h1>
    ${formTitles.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
  </div>
  <div class="meta">${metaHtml}</div>
  ${fieldsHtml}
  ${attachmentsHtml}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', 'application-print-frame');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const iframeWindow = iframe.contentWindow;
  const iframeDocument = iframeWindow.document;
  iframeDocument.open();
  iframeDocument.write(html);
  iframeDocument.close();

  await waitForImages(iframeDocument);
  await new Promise((resolve) => setTimeout(resolve, 250));

  const cleanup = () => {
    try {
      document.body.removeChild(iframe);
    } catch (e) {
      // ignore
    }
  };

  iframeWindow.focus();
  iframeWindow.onafterprint = cleanup;
  try {
    iframeWindow.print();
  } catch (error) {
    cleanup();
    throw error;
  }
  setTimeout(cleanup, 60_000);
};

export default printApplicationPreview;
