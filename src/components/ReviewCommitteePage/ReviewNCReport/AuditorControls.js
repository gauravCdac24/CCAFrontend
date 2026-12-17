import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, IconButton, Button, TextField, Dialog, DialogContent, DialogTitle } from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import FormWrapper from "../../global/util/FormWrapper";
import { useNavigate, useParams } from "react-router-dom";
import { decrypt } from "../../global/util/EncryptDecrypt";
import AuditService from "../../../service/AuditService/AuditService";
import MinimumAttempt from "../../../service/AdminService/MinimumAttempt";
import dateFormatter from "../../global/util/DateFormatter";
import CloseIcon from "@mui/icons-material/Close";
import { approveButton, rejectButton } from '../../global/common/decisionButtonStyles';

const sectionTitle = { display: 'block', mb: 1.5, pl: 1.25, borderLeft: 4, borderLeftColor: 'tracker.link', fontWeight: 700, lineHeight: 1.4 };
const card = { minWidth: 0, p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' };
const outlinedButton = { textTransform: 'none', color: 'tracker.link', borderColor: 'tracker.link', '&:hover': { color: 'tracker.link', borderColor: 'tracker.link', backgroundColor: 'formcolor.main' } };

const REPORT = {
  title: 'Final eSigned Report',
  description: 'Audit report signed by the audit agency',
  fileName: 'FinalReviewAuditReport.pdf',
  load: AuditService.getFinalReviewReportBlob,
  getError: (error, action) => error?.message || `Unable to ${action} the Final eSigned Report.`,
};

const ACCEPTANCE_LETTER = {
  title: 'Acceptance Letter',
  description: 'Acceptance of the audit report, signed by the applicant',
  fileName: 'AcceptanceLetter.pdf',
  load: AuditService.getAcceptanceLetterBlob,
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
const RemarksSection = ({ title, titleId, items, getFile, onDownload }) => (
  <Box component="section" aria-labelledby={titleId} sx={{ mt: 3 }}>
    <Typography component="h3" variant="body1" id={titleId} sx={sectionTitle}>{title}</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      {items.map((item, index) => (
        <Box key={index} sx={card}>
          <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.remarks || '-'}</Box>
          {getFile(item) && (
            <Button type="button" variant="outlined" startIcon={<DownloadOutlined />} onClick={() => onDownload(getFile(item))} sx={{ ...outlinedButton, mt: 1.5 }}>
              Download Report
            </Button>
          )}
        </Box>
      ))}
    </Box>
  </Box>
);

const AuditorControls = () => {
  const { id } = useParams();
  const ApplicantUserName = decrypt(id);
  const navigate = useNavigate();
  const remarksRef = useRef(null);
  const [remarksError, setRemarksError] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [preview, setPreview] = useState({ title: "", url: null });
  const [radioValue, setRadioValue] = useState({
    compliance: "",
    applicantUserName: ApplicantUserName,
    creteriaId: '',
    remarks: '',
    isreject: false,
  });
  const handleClose = () => setOpen(false);
  const [open, setOpen] = useState(false);


  // Release the PDF when another one is opened and when the page is left
  useEffect(() => () => {
    if (preview.url) window.URL.revokeObjectURL(preview.url);
  }, [preview.url]);

  const withDocument = async (document, action, use) => {
    try {
      setLoading(true);
      use(new Blob([await document.load(ApplicantUserName)], { type: "application/pdf" }));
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

  const handleChange = (event) => {
    setRemarksError("");
    setRadioValue((prevState) => ({
      ...prevState,
      remarks: event.target.value,
    }));
  };



  const [allMinimumAttemptList, setAllMinimumAttemptsList] = useState([]);

  const getAllMinimumAttempt = () => {
    setLoading(true);
    MinimumAttempt.getAllActiveMinimumAttemptList()
      .then((response) => {
        console.log("Fetched Minimum Attempts list:", response.data);
        setAllMinimumAttemptsList(() => {
          return response.data.map((obj, index) => {
            obj['id'] = index + 1;
            obj['created'] = dateFormatter(obj.created);
            obj['updated'] = dateFormatter(obj.updated);
            return obj;
          });
        });
      })
      .catch((err) => {
        console.error("Error fetching Minimum Attempts list:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const [allShortComming, setAllShortComming] = useState([]);
  const [maxAuditAttempts, setMaxAuditAttempts] = useState(3);

  const countCommitteeRejections = (records = []) =>
    records.filter((record) => {
      const type = record.shortcomings;
      if (type === 'COMMITTEE_REJECTION') {
        return true;
      }
      return !type || (type !== 'COMMITTEE_APPROVAL' && type !== 'CCA_RESET');
    }).length;

  const committeeRejectionCount = countCommitteeRejections(allShortComming);
  const isThirdRejectionAttempt =
    maxAuditAttempts > 0 && committeeRejectionCount + 1 >= maxAuditAttempts;

  const getAllShortComming = () => {
    setLoading(true);
    AuditService.getAllShortComming(ApplicantUserName)
      .then((response) => {
        console.log("Fetched Short Comming list:", response.data);
        setAllShortComming(response.data)
      })
      .catch((err) => {
        console.error("Error fetching Short Comming list:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const [reviewRemarks, setReviewRemarks] = useState([])
  // Fetching audit control data
  const getAllRemarksReviewer = () => {
    setLoading(true);
    AuditService.getByAllShortCommingReportApplicantUserName(ApplicantUserName)
      .then((response) => {
        setReviewRemarks(response.data);
      })
      .catch((err) => {

      })
      .finally(() => {
        setLoading(false);
      });
  };

 const [auditorRemarks, setAuditorRemarks] = useState([])
  // Fetching audit control data
  const getAllRemarksAuditor = () => {
    setLoading(true);
    AuditService.getByAllAuditorRemarksByApplicantUserName(ApplicantUserName)
      .then((response) => {
        setAuditorRemarks(response.data);
      })
      .catch((err) => {

      })
      .finally(() => {
        setLoading(false);
      });
  };


  useEffect(() => {
    getAllMinimumAttempt();
    getAllShortComming();
    getAllRemarksReviewer();
    getAllRemarksAuditor();
  }, []);

  useEffect(() => {
    if (allMinimumAttemptList.length > 0) {
      const activeConfig = allMinimumAttemptList.find((item) => item.status === 'Active')
        || allMinimumAttemptList[0];
      if (activeConfig?.applicationAudit != null) {
        setMaxAuditAttempts(activeConfig.applicationAudit);
      }
    }
  }, [allMinimumAttemptList]);

  const handleRejectedSubmit = (e) => {
    e.preventDefault();
    radioValue.isreject = isThirdRejectionAttempt;

    if (!radioValue.remarks.trim()) {
      setRemarksError(isThirdRejectionAttempt
        ? "Please enter remarks before recommending rejection."
        : "Please enter remarks before sending back to the applicant.");
      remarksRef.current?.focus();
      return;
    }

    showAlert({
      messageTitle: "Confirm",
      messageContent: isThirdRejectionAttempt
        ? "This is the final committee rejection. The application will be sent to CCA for rejection approval. Continue?"
        : "The application will be sent back to the applicant to re-fill the NC report. Continue?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: () => handleConfrimSubmit(),
    });
  };


  const downloadDigitallySignedDocument = async (filename) => {

    try {
      const response = await AuditService.downloadShortCommingDocument(filename);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      const contentDisposition = response.headers['content-disposition'];


      const fileName = contentDisposition
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : "ShortCommingReport.pdf";



      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

    } catch (error) {
      console.error('Error downloading file:', error);

    }

  }

const downloadAuditorReviewDocument = async (filename) => {

    try {
      const response = await AuditService.viewAuditReport(filename);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      const contentDisposition = response.headers['content-disposition'];


      const fileName = contentDisposition
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : "AuditReviewReport.pdf";



      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

    } catch (error) {
      console.error('Error downloading file:', error);

    }

  }


  


  const handleConfrimSubmit = () => {

    const applicantRemarks = new FormData();
    applicantRemarks.append("remarks", radioValue.remarks);
    applicantRemarks.append("applicantUserName", radioValue.applicantUserName);
    applicantRemarks.append("isreject", radioValue.isreject)
    setLoading(true);
    AuditService.changeTheStatusRejected(applicantRemarks)
      .then(() => {
        showAlert({
          messageTitle: 'Success',
          messageContent: radioValue.isreject
            ? 'Application Recommended for Rejection Successfully.'
            : 'NC Report Sent Back to Applicant Successfully.',
          confirmText: 'Ok',
          onConfirm: () => window.location.href = '/applicationreviewcommittee/ncreport',
        });

      })
      .catch((err) => {
        const errorMessage = err.response?.data?.message || 'Request failed. Please try again later.';
        showAlert({
          messageTitle: 'Error',
          messageContent: errorMessage,
          confirmText: 'Ok',
        });
      })
      .finally(() => setLoading(false));

  }

  const handleApprovedSubmit = (e) => {
    e.preventDefault();

    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure you want to submit?",
      confirmText: "Yes",
      closeText: "No",
      // fullWidth: true,
      // maxWidth: "sm",
      onConfirm: () => handleSubmit(),
    });
  };





  const handleSubmit = () => {

    const applicantRemarks = new FormData();
    applicantRemarks.append("remarks", radioValue.remarks);
    applicantRemarks.append("applicantUserName", radioValue.applicantUserName);
    setLoading(true);
    AuditService.changeTheStatusApprove(applicantRemarks)
      .then(() => {
        showAlert({
          messageTitle: 'Success',
          messageContent: 'eSigned Audit Report and Acceptance Letter Approved Successfully.',
          confirmText: 'Ok',
          onConfirm: () => window.location.href = '/applicationreviewcommittee/ncreport',
        });
      })
      .catch((err) => {
        const errorMessage = err.response?.data?.message || 'Request failed. Please try again later.';
        showAlert({
          messageTitle: 'Error',
          messageContent: errorMessage,
          confirmText: 'Ok',
        });
      })
      .finally(() => setLoading(false));

  }

  return (
    <>
      <LoaderProgress open={isLoading} />
      <FormWrapper headingText="Review NC Details">
        <Box component="section" aria-labelledby="auditDocumentsTitle">
          <Typography component="h3" variant="body1" id="auditDocumentsTitle" sx={sectionTitle}>Audit Documents</Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>
            {[REPORT, ACCEPTANCE_LETTER].map((document) => (
              <DocumentCard key={document.title} document={document} onView={() => viewDocument(document)} onDownload={() => downloadDocument(document)} />
            ))}
          </Box>
        </Box>

        {reviewRemarks.length > 0 && (
          <RemarksSection
            title="Applicant Remarks"
            titleId="applicantRemarksTitle"
            items={reviewRemarks}
            getFile={(item) => item.shortcomingReport}
            onDownload={downloadDigitallySignedDocument}
          />
        )}

        {auditorRemarks.length > 0 && (
          <RemarksSection
            title="Auditor Remarks"
            titleId="auditorRemarksTitle"
            items={auditorRemarks}
            getFile={(item) => item.auditorReviewReport}
            onDownload={downloadAuditorReviewDocument}
          />
        )}

        <Box component="section" sx={{ mt: 3 }}>
          <Typography component="label" variant="body1" htmlFor="reviewerRemarks" sx={sectionTitle}>Reviewer Remarks</Typography>
          <TextField
            id="reviewerRemarks"
            inputRef={remarksRef}
            multiline
            rows={4}
            fullWidth
            placeholder="Enter your remarks on the audit report"
            value={radioValue.remarks}
            onChange={handleChange}
            error={Boolean(remarksError)}
            helperText={remarksError || `Remarks are required to ${isThirdRejectionAttempt ? 'recommend rejection' : 'send the report back to the applicant'}.`}
            FormHelperTextProps={{ sx: { mx: 0 } }}
            InputProps={{ style: { padding: '10px' } }}
          />
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1.5, mt: 3, pt: 2, borderTop: 1, borderColor: 'tablecolor.border' }}>
          <Button type="button" variant="outlined" color="inherit" sx={{ minWidth: 110, borderColor: 'tablecolor.border' }} onClick={() => navigate('/applicationreviewcommittee/ncreport')}>Back</Button>
          <Button type="button" variant="contained" sx={{ ...rejectButton, minWidth: 110 }} onClick={handleRejectedSubmit}>
            {isThirdRejectionAttempt ? 'Recommend for Rejection' : 'Send Back to Applicant'}
          </Button>
          <Button type="button" variant="contained" sx={{ ...approveButton, minWidth: 110 }} onClick={handleApprovedSubmit}>Approve</Button>
        </Box>
      </FormWrapper>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="lg" aria-labelledby="documentPreviewTitle">
        <DialogTitle id="documentPreviewTitle" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, py: 1, backgroundColor: 'primary.main', color: 'primary.text' }}>
          {preview.title}
          <IconButton aria-label="Close" onClick={handleClose} sx={{ color: 'primary.text' }}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, height: '75vh', overflow: 'hidden' }}>
          {preview.url && <iframe src={preview.url} title={preview.title} width="100%" height="100%" style={{ border: 0, display: 'block' }} />}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AuditorControls;
