import React, { useEffect, useState } from "react";
import { Box, Typography, IconButton, Button, TextField, Dialog, DialogContent, DialogTitle } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import showAlert from "../global/common/MessageBox/AlertService";
import { approveButton, rejectButton } from "../global/common/decisionButtonStyles";

// Shared by the committee's NC review pages of the application audit and the annual audit.

export const sectionTitle = { display: 'block', mb: 1.5, pl: 1.25, borderLeft: 4, borderLeftColor: 'tracker.link', fontWeight: 700, lineHeight: 1.4 };
export const card = { minWidth: 0, p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' };
export const outlinedButton = { textTransform: 'none', color: 'tracker.link', borderColor: 'tracker.link', '&:hover': { color: 'tracker.link', borderColor: 'tracker.link', backgroundColor: 'formcolor.main' } };

export const ACCEPTANCE_LETTER_CARD = {
  title: 'Acceptance Letter',
  description: 'Acceptance of the audit report, signed by the applicant',
  fileName: 'AcceptanceLetter.pdf',
  getError: () => 'The eSigned Acceptance Letter is not available for this application.',
};

const DocumentCard = ({ document: { title, description }, onView, onDownload }) => (
  <Box sx={{ ...card, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
    <PictureAsPdfOutlined aria-hidden sx={{ fontSize: 36, color: 'tracker.link' }} />
    <Box sx={{ flex: '1 1 180px', minWidth: 0 }}>
      <Box sx={{ fontWeight: 700 }}>{title}</Box>
      <Box sx={{ mt: 0.25, fontSize: '13px' }}>{description}</Box>
    </Box>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      <Button type="button" variant="outlined" startIcon={<VisibilityOutlined />} aria-label={`View ${title}`} onClick={onView} sx={outlinedButton}>View</Button>
      <Button type="button" variant="contained" startIcon={<DownloadOutlined />} aria-label={`Download ${title}`} onClick={onDownload} sx={{ textTransform: 'none', color: 'primary.text' }}>Download</Button>
    </Box>
  </Box>
);

/** Remarks and reports given earlier by the applicant or the auditor. */
export const RemarksSection = ({ title, titleId, items, getFile, onDownload, downloadLabel = 'Download Report' }) => (
  <Box component="section" aria-labelledby={titleId} sx={{ mt: 3 }}>
    <Typography component="h3" variant="body1" id={titleId} sx={sectionTitle}>{title}</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      {items.map((item, index) => (
        <Box key={index} sx={card}>
          <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.remarks || '-'}</Box>
          {getFile(item) && (
            <Button type="button" variant="outlined" startIcon={<DownloadOutlined />} onClick={() => onDownload(getFile(item))} sx={{ ...outlinedButton, mt: 1.5 }}>
              {downloadLabel}
            </Button>
          )}
        </Box>
      ))}
    </Box>
  </Box>
);

export const DocumentsSection = ({ documents, onView, onDownload }) => (
  <Box component="section" aria-labelledby="auditDocumentsTitle">
    <Typography component="h3" variant="body1" id="auditDocumentsTitle" sx={sectionTitle}>Audit Documents</Typography>
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>
      {documents.map((document) => (
        <DocumentCard key={document.title} document={document} onView={() => onView(document)} onDownload={() => onDownload(document)} />
      ))}
    </Box>
  </Box>
);

/** Opens a document in a popup or downloads it. `documentDialog` has to be rendered on the page. */
export const useDocumentViewer = (userName, setLoading) => {
  const [preview, setPreview] = useState({ title: "", url: null });
  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen(false);

  // Release the PDF when another one is opened and when the page is left
  useEffect(() => () => {
    if (preview.url) window.URL.revokeObjectURL(preview.url);
  }, [preview.url]);

  const withDocument = async (document, action, use) => {
    try {
      setLoading(true);
      use(new Blob([await document.load(userName)], { type: "application/pdf" }));
    } catch (error) {
      console.error("Error fetching file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: document.getError(error, action),
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const viewDocument = (document) => withDocument(document, "open", (blob) => {
    setPreview({ title: document.title, url: window.URL.createObjectURL(blob) });
    setOpen(true);
  });

  const downloadDocument = (document) => withDocument(document, "download", (blob) => {
    const url = window.URL.createObjectURL(blob);
    const link = window.document.createElement("a");
    link.href = url;
    link.setAttribute("download", document.fileName);
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  });

  const documentDialog = (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="lg" aria-labelledby="documentPreviewTitle">
      <DialogTitle id="documentPreviewTitle" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, py: 1, backgroundColor: 'primary.main', color: 'primary.text' }}>
        {preview.title}
        <IconButton aria-label="Close" onClick={handleClose} sx={{ color: 'primary.text' }}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, height: '75vh', overflow: 'hidden' }}>
        {preview.url && <iframe src={preview.url} title={preview.title} width="100%" height="100%" style={{ border: 0, display: 'block' }} />}
      </DialogContent>
    </Dialog>
  );

  return { viewDocument, downloadDocument, documentDialog };
};

/** The reviewer's remarks with the Back, Send Back / Recommend for Rejection and Approve buttons. */
export const ReviewerDecision = ({ remarks, remarksError, remarksRef, isFinalRejection, onRemarksChange, onBack, onReject, onApprove }) => (
  <>
    <Box component="section" sx={{ mt: 3 }}>
      <Typography component="label" variant="body1" htmlFor="reviewerRemarks" sx={sectionTitle}>Reviewer Remarks</Typography>
      <TextField
        id="reviewerRemarks"
        inputRef={remarksRef}
        multiline
        rows={4}
        fullWidth
        placeholder="Enter your remarks on the audit report"
        value={remarks}
        onChange={onRemarksChange}
        error={Boolean(remarksError)}
        helperText={remarksError || `Remarks are required to ${isFinalRejection ? 'recommend rejection' : 'send the report back to the applicant'}.`}
        FormHelperTextProps={{ sx: { mx: 0 } }}
        InputProps={{ style: { padding: '10px' } }}
      />
    </Box>

    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1.5, mt: 3, pt: 2, borderTop: 1, borderColor: 'tablecolor.border' }}>
      <Button type="button" variant="outlined" color="inherit" sx={{ mr: 'auto', minWidth: 110, borderColor: 'tablecolor.border' }} onClick={onBack}>Back</Button>
      <Button type="button" variant="contained" sx={{ ...rejectButton, minWidth: 110 }} onClick={onReject}>
        {isFinalRejection ? 'Recommend for Rejection' : 'Send Back to Applicant'}
      </Button>
      <Button type="button" variant="contained" sx={{ ...approveButton, minWidth: 110 }} onClick={onApprove}>Approve</Button>
    </Box>
  </>
);
