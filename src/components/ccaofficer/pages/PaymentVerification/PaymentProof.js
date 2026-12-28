import { useEffect, useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from "@mui/material";
import {
  AccountBalanceOutlined, CalendarMonthOutlined, CloudUploadOutlined, CurrencyRupee,
  NumbersOutlined, PersonOutlined, PictureAsPdfOutlined, ReceiptLongOutlined,
} from "@mui/icons-material";
import dayjs from "dayjs";
import LoaderProgress from "../../../global/common/LoaderProgress";
import FormWrapper from "../../../global/util/FormWrapper";
import showAlert from "../../../global/common/MessageBox/AlertService";
import ApplicationForm from "../../../../service/NewLicenseService/ApplicationForm";
import pickPdfFile from "../../../global/util/pickPdfFile";
import { decrypt, encrypt } from "../../../global/util/EncryptDecrypt";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { hasLicenseAction } from "../../../global/util/licenseAcquisitionWorkflow";
import { approveButton, rejectButton } from '../../../global/common/decisionButtonStyles';

const MAX_REASON_LENGTH = 500;

const sectionTitle = { display: 'block', mb: 1.5, pl: 1.25, borderLeft: 4, borderLeftColor: 'tracker.link', fontWeight: 700, lineHeight: 1.4 };

const Detail = ({ icon: Icon, label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0, p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}>
    <Icon aria-hidden sx={{ mt: 0.25, color: 'tracker.link' }} />
    <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Box component="dt" sx={{ fontSize: '13px' }}>{label}</Box>
      <Box component="dd" sx={{ m: 0, mt: 0.25, fontWeight: 700 }}>{value || '-'}</Box>
    </Box>
  </Box>
);

const PaymentProof = () => {

  const { id } = useParams();
const intentAppId = decrypt(id);


  const [requiredDoc, setRequiredDoc] = useState({
    intentAppId: "",
    file: null,
    amount: "",
    selectedDate: "",
    transactionNumber: "",
  });
  const [applicantPaymentProofList, setApplicantPaymentProofList] = useState({});
  const [allowedActions, setAllowedActions] = useState([]);
  const [readOnly, setReadOnly] = useState(true);
  const [isLoading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  // Update requiredDoc once payment proof data is available
useEffect(() => {
  if (applicantPaymentProofList && Object.keys(applicantPaymentProofList).length > 0) {
    setRequiredDoc((prev) => ({
      ...prev,
      intentAppId,
      amount: applicantPaymentProofList.amount,
      transactionNumber: applicantPaymentProofList.transactionID,
      selectedDate: applicantPaymentProofList.dateOfPayment // adjust field name if different
    }));
  }
}, [applicantPaymentProofList, intentAppId]);



  const handleFileChange = (event) => {
    const file = pickPdfFile(event);
    if (!file) {
      // The input was cleared, so a file chosen earlier must not be sent either
      if (!event.target.value) setRequiredDoc((prev) => ({ ...prev, file: null }));
      return;
    }
    setRequiredDoc((prev) => ({ ...prev, file }));
    setFormErrors((prev) => ({ ...prev, file: "" }));
  };

  const getApplicantPaymentProofByIntentId = () => {
 
         setLoading(true);
         ApplicationForm.getApplicantPaymentProofByIntentId(encrypt(intentAppId))
             .then((res) => {
              const data = res.data || {};
              const paymentProof = data.paymentProof || data;
              setApplicantPaymentProofList({
                ...paymentProof,
                transactionType: data.transactionType ?? paymentProof.transactionType,
                draftNo: data.draftNo ?? paymentProof.draftNo,
              });
             })
             .catch((err) => {
 
             })
             .finally(() => {
                 setLoading(false);
             })
 
 
     }
     useEffect(() => {
      getApplicantPaymentProofByIntentId();
      ApplicationForm.getLicenseAcquisitionWorkflow(intentAppId, 'CCA_OFFICER')
        .then((res) => {
          setAllowedActions(res.data?.allowedActions || []);
          setReadOnly(Boolean(res.data?.readOnly));
        })
        .catch(() => {
          setAllowedActions([]);
          setReadOnly(true);
        });
  }, []);

  const canVerifyPayment = hasLicenseAction(allowedActions, 'VERIFY_PAYMENT');

  const validateForm = () => {
    let errors = {};
  
    // File Validation
    if (!requiredDoc.file) errors.file = "File is required.";
  
    // Amount Validation (Only Numbers, Must be 6 Digits)
    if (!requiredDoc.amount) {
      errors.amount = "Amount is required.";
    } else if (requiredDoc.amount !== 25000) {
      errors.amount = "Amount must be exactly 25,000.";
  }
  
    // Transaction Number Validation (Max 30 chars, No Special Characters)
    if (!requiredDoc.transactionNumber) {
      errors.transactionNumber = "Transaction ID is required.";
    } else if (requiredDoc.transactionNumber.length > 30) {
      errors.transactionNumber = "Transaction ID must be 30 characters or less.";
    } else if (!/^[a-zA-Z0-9]+$/.test(requiredDoc.transactionNumber)) {
      errors.transactionNumber = "Transaction ID must contain only letters and numbers.";
    }
  
    // Date Validation
    if (!requiredDoc.selectedDate) errors.date = "Date is required.";
  
    setFormErrors(errors);
    return errors;
  };
  
  const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(`${routeRootPath}/paymentverification`, { replace: true })
  }


  const handleConfirmSubmit = () => {
    setLoading(true);

    ApplicationForm.getPaymentVerificationApplicationForm(requiredDoc)
      .then((response) => {
        showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
          confirmText: 'Ok',
          closeParent: true,
          onConfirm: ()=>handleBack()
        });
        // refreshApplication();
      })
      .catch((err) => {
        showAlert({
          messageTitle: "Error",
          messageContent:
            err.response.data && typeof err.response.data === "object"
              ? "Your request cannot be processed at this time. Please try again later."
              : err.response.data || "Your request cannot be processed at this time. Please try again later.",
          confirmText: "Ok",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleApprove = () => {
    const errors = validateForm();
    if (Object.keys(errors).length === 0) {
      showAlert({
        messageTitle: "Confirm",
        messageContent:
          "Are you sure you want to submit? You cannot re-upload the documents again. Please verify before uploading.",
        confirmText: "Yes",
        closeText: "No",
        fullWidth: true,
        maxWidth: "sm",
        onConfirm: ()=>handleConfirmSubmit(),
      });
    }
  };


  const openReject = () => {
    setReason("");
    setReasonError("");
    setRejectOpen(true);
  };

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError("Reason for rejection is required.");
      return;
    }
    setRejectOpen(false);
    setLoading(true);
    ApplicationForm.rejectPaymentProof(intentAppId, reason.trim())
      .then((response) => {
        showAlert({
          messageTitle: "Success",
          messageContent: response.data,
          confirmText: "Ok",
          disableOutsideKeyDown: true,
          onConfirm: handleBack,
        });
      })
      .catch((err) => {
        showAlert({
          messageTitle: "Error",
          messageContent: typeof err.response?.data === "string" && err.response.data
            ? err.response.data
            : "Your request cannot be processed at this time. Please try again later.",
          confirmText: "Ok",
        });
      })
      .finally(() => setLoading(false));
  };

  const { amount, dateOfPayment } = applicantPaymentProofList;
  const paymentDate = dateOfPayment ? dayjs(dateOfPayment) : null;
  const details = [
    [PersonOutlined, 'Username', applicantPaymentProofList.indivApplicationId?.userName],
    [CurrencyRupee, 'Amount', amount != null && `\u20B9 ${Number(amount).toLocaleString('en-IN')}`],
    [CalendarMonthOutlined, 'Date of Payment', paymentDate?.isValid() && paymentDate.format('DD-MMM-YYYY')],
    [AccountBalanceOutlined, 'Transaction Type', applicantPaymentProofList.transactionType],
    [NumbersOutlined, 'DD / Cheque / UTR No.', applicantPaymentProofList.draftNo],
    [ReceiptLongOutlined, 'Transaction ID', applicantPaymentProofList.transactionID],
  ];
  const detailErrors = [formErrors.amount, formErrors.transactionNumber, formErrors.date].filter(Boolean);

  return (
    <>
      <LoaderProgress open={isLoading} />
      <FormWrapper headingText={canVerifyPayment ? "Payment Proof Verification Details" : "Payment Proof Details (View Only)"}>
        <Box component="section" aria-labelledby="paymentDetailsTitle">
          <Typography component="h3" variant="body1" id="paymentDetailsTitle" sx={sectionTitle}>Payment Details</Typography>
          <Box component="dl" sx={{ m: 0, display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' } }}>
            {details.map(([icon, label, value]) => <Detail key={label} icon={icon} label={label} value={value} />)}
          </Box>
          {detailErrors.length > 0 && (
            <Alert severity="error" sx={{ mt: 2 }}>
              This payment cannot be approved: {detailErrors.join(' ')}
            </Alert>
          )}
        </Box>

        {canVerifyPayment && (
          <Box component="section" aria-labelledby="paymentDocumentTitle" sx={{ mt: 3 }}>
            <Typography component="h3" variant="body1" id="paymentDocumentTitle" sx={sectionTitle}>
              Payment Verification Document<span className="req-asterisk">*</span>
            </Typography>
            <Box
              sx={{
                display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, p: 2,
                border: 1, borderStyle: 'dashed', borderColor: formErrors.file ? 'error.main' : 'tracker.link', borderRadius: '8px',
                backgroundColor: 'bodycolor.main', color: 'bodycolor.text',
              }}
            >
              <PictureAsPdfOutlined aria-hidden sx={{ fontSize: 36, color: 'tracker.link' }} />
              <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
                <Box sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{requiredDoc.file?.name || 'No file selected'}</Box>
                <Box sx={{ mt: 0.25, fontSize: '13px' }}>Only PDF, maximum size 5 MB</Box>
              </Box>
              <Button component="label" variant="contained" startIcon={<CloudUploadOutlined />} sx={{ color: 'primary.text' }}>
                {requiredDoc.file ? 'Change File' : 'Upload File'}
                <input type="file" name="file" accept="application/pdf,.pdf" hidden onChange={handleFileChange} />
              </Button>
            </Box>
            {formErrors.file && <Typography role="alert" color="error" variant="body2" sx={{ mt: 1 }}>{formErrors.file}</Typography>}
          </Box>
        )}

        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1.5, mt: 3, pt: 2, borderTop: 1, borderColor: 'tablecolor.border' }}>
          <Button type="button" variant="outlined" color="inherit" sx={{ mr: 'auto', minWidth: 110, borderColor: 'tablecolor.border' }} onClick={handleBack}>Back</Button>
          {canVerifyPayment && (
            <>
              <Button type="button" variant="contained" sx={{ ...rejectButton, minWidth: 110 }} onClick={openReject}>Reject</Button>
              <Button type="button" variant="contained" sx={{ ...approveButton, minWidth: 110 }} onClick={handleApprove}>Approve</Button>
            </>
          )}
        </Box>
      </FormWrapper>

      <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)} fullWidth maxWidth="sm" aria-labelledby="rejectPaymentTitle">
        <DialogTitle id="rejectPaymentTitle" sx={{ backgroundColor: 'primary.main', color: 'primary.text' }}>Reject Payment Proof</DialogTitle>
        <DialogContent dividers sx={{ backgroundColor: 'formcolor.main', color: 'formcolor.text' }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            The applicant will see this reason and can then upload a corrected payment proof.
          </Typography>
          <Typography component="label" htmlFor="rejectionReason" variant="body1" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
            Reason for Rejection<span className="req-asterisk">*</span>
          </Typography>
          <TextField
            id="rejectionReason"
            fullWidth
            multiline
            rows={4}
            autoFocus
            value={reason}
            onChange={(event) => { setReason(event.target.value); setReasonError(""); }}
            error={Boolean(reasonError)}
            helperText={reasonError || `${reason.length}/${MAX_REASON_LENGTH}`}
            inputProps={{ maxLength: MAX_REASON_LENGTH }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, backgroundColor: 'bodycolor.main' }}>
          <Button type="button" variant="outlined" color="inherit" sx={{ color: 'formcolor.text', borderColor: 'tablecolor.border' }} onClick={() => setRejectOpen(false)}>Cancel</Button>
          <Button type="button" variant="contained" sx={rejectButton} onClick={handleReject}>Reject Payment</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PaymentProof;
