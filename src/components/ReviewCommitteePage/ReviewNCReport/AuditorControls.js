import React, { useEffect, useState } from "react";
import { Box, Typography, IconButton, Collapse, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, FormControlLabel, Radio, Grid, TextField, Tooltip, InputLabel, Link, Dialog, DialogContent } from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AuditControlService from "../../../service/AdminService/AuditControlService";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import FormWrapper from "../../global/util/FormWrapper";
import { useParams } from "react-router-dom";
import { decrypt } from "../../global/util/EncryptDecrypt";
import AuditService from "../../../service/AuditService/AuditService";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import MinimumAttempt from "../../../service/AdminService/MinimumAttempt";
import dateFormatter from "../../global/util/DateFormatter";
import CloseIcon from "@mui/icons-material/Close";
const VisuallyHiddenInput = styled('input')({
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: '0',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  border: '0',
});

const AuditorControls = () => {
  const { id } = useParams();
  const ApplicantUserName = decrypt(id);
  const [isLoading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [radioValue, setRadioValue] = useState({
    compliance: "",
    applicantUserName: ApplicantUserName,
    creteriaId: '',
    remarks: '',
    isreject: false,
  });
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const [open, setOpen] = useState(false);



  useEffect(() => {
    console.log("open:", open);
    console.log("pdfUrl:", pdfUrl);
  }, [open, pdfUrl]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        window.URL.revokeObjectURL(pdfUrl);
        console.log("Revoked URL on unmount:", pdfUrl);
      }
    };
  }, [pdfUrl]);
  const handleViewDocument = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AuditService.getFinalReviewReportBlob(ApplicantUserName);
      if (pdfUrl) {
        window.URL.revokeObjectURL(pdfUrl);
      }
      const url = window.URL.createObjectURL(pdfBlob);
      setPdfUrl(url);
      setOpen(true);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: error?.message || "Unable to open the Final eSigned Report.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDocument = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AuditService.getFinalReviewReportBlob(ApplicantUserName);
      const url = window.URL.createObjectURL(
        new Blob([pdfBlob], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "FinalReviewAuditReport.pdf");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: error?.message || "Unable to download the Final eSigned Report.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewAcceptanceLetter = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AuditService.getAcceptanceLetterBlob(ApplicantUserName);
      if (pdfUrl) {
        window.URL.revokeObjectURL(pdfUrl);
      }
      const url = window.URL.createObjectURL(pdfBlob);
      setPdfUrl(url);
      setOpen(true);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: "The eSigned Acceptance Letter is not available for this application.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAcceptanceLetter = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AuditService.getAcceptanceLetterBlob(ApplicantUserName);
      const url = window.URL.createObjectURL(
        new Blob([pdfBlob], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "AcceptanceLetter.pdf");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: "The eSigned Acceptance Letter is not available for this application.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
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
      showAlert({
        messageTitle: "Error",
        messageContent: "Please enter remarks before rejecting.",
        confirmText: "Ok",
      });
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
    AuditService.changeTheStatusRejected(applicantRemarks)
      .then((response) => {
        //console.log(response.data)
        showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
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
    AuditService.changeTheStatusApprove(applicantRemarks)
      .then((response) => {
        //console.log(response.data)
        showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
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
      <FormWrapper headingText="Review NC Details ">
        <Box component="form" noValidate>


          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item>
              <Typography variant="h6" sx={{ mt: 1 }}>
                Final eSigned Report:
              </Typography>
            </Grid>

            <Grid item>
              <Grid container spacing={2} direction="row">
              <Grid item>
                <Button variant="text" color="primary" onClick={handleViewDocument} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  View
                </Button>
              </Grid>
              <Grid item>
                <Button variant="text" color="primary" onClick={handleDownloadDocument} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  Download
                </Button>
              </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item>
              <Typography variant="h6" sx={{ mt: 1 }}>
                Acceptance Letter:
              </Typography>
            </Grid>

            <Grid item>
              <Grid container spacing={2} direction="row">
              <Grid item>
                <Button variant="text" color="primary" onClick={handleViewAcceptanceLetter} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  View
                </Button>
              </Grid>
              <Grid item>
                <Button variant="text" color="primary" onClick={handleDownloadAcceptanceLetter} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  Download
                </Button>
              </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
              <DialogContent style={{ padding: 0, overflow: "hidden" }}>
                <IconButton
                  aria-label="close"
                  onClick={handleClose}
                  style={{ position: "absolute", right: 8, top: 8 }}
                >
                  <CloseIcon />
                </IconButton>
                {pdfUrl ? (
                  <div>
                    <iframe
                      src={pdfUrl}
                      width="100%"
                      height="600px"
                      style={{ border: "none" }}
                      title="PDF Preview"
                    />
                    <Typography>
                      If the PDF does not display,{" "}
                      <a href={pdfUrl} download="document.pdf">
                        download it here
                      </a>.
                    </Typography>
                  </div>
                ) : (
                  <Typography>Loading PDF...</Typography>
                )}
              </DialogContent>
            </Dialog>


          {reviewRemarks.length > 0 && (
          <Grid container spacing={2} sx={{ mt: 2, mb: 2 }}>
            {reviewRemarks.map((item, index) => (
              <React.Fragment key={index}> {/* Use Fragment to wrap all elements for each item */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>
                    Applicant Remarks
                  </Typography>
                  <TextField
                    multiline
                    rows={4}
                    variant="outlined"
                    value={item.remarks}
                    disabled
                    fullWidth
                    InputProps={{
                      style: {
                        padding: '10px',
                      },
                    }}
                  />
                </Grid>


                <Grid item xs={12}>
                  <Grid container spacing={1} direction="row" alignItems="center">
                    <Grid item>
                      <Typography variant="h6" style={{ marginTop: "10px" }}>
                        Applicant Report:
                      </Typography>
                    </Grid>
                    <Grid item>
                      <Typography
                        variant="body1"
                        className="app-link" style={{ marginLeft: '10px', cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => downloadDigitallySignedDocument(item.shortcomingReport)}
                      >
                        {item.shortcomingReport}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </React.Fragment>
            ))}
          </Grid>
          )}


 {auditorRemarks.length > 0 && (
 <Grid container spacing={2} sx={{ mt: 2, mb: 2 }}>
            {auditorRemarks.map((item, index) => (
              <React.Fragment key={index}> {/* Use Fragment to wrap all elements for each item */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>
                    Auditor Remarks
                  </Typography>
                  <TextField
                    multiline
                    rows={4}
                    variant="outlined"
                    value={item.remarks}
                    disabled
                    fullWidth
                    InputProps={{
                      style: {
                        padding: '10px',
                      },
                    }}
                  />
                </Grid>


                <Grid item xs={12}>
                  <Grid container spacing={1} direction="row" alignItems="center">
                    <Grid item>
                      <Typography variant="h6" style={{ marginTop: "10px" }}>
                        Auditor Report:
                      </Typography>
                    </Grid>
                    <Grid item>
                      <Typography
                        variant="body1"
                        className="app-link" style={{ marginLeft: '10px', cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => downloadAuditorReviewDocument(item.auditorReviewReport	)}
                      >
                        {item.auditorReviewReport}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </React.Fragment>
            ))}
          </Grid>
          )}




          <Grid container spacing={2} sx={{ mt: 4 }}>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>Reviewer Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                value={radioValue.remarks}
                fullWidth
                onChange={handleChange}

                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>

          <Grid container direction="row" sx={{ mt: 4 }} spacing={2} justifyContent="center" alignItems="center">
            <Grid item  >
              <Button type="submit" fullWidth variant="contained" sx={{ minWidth: 110 }} onClick={handleApprovedSubmit} >
                Approve
              </Button>
            </Grid>
            <Grid item  >
              <Button type="button" color="inherit" fullWidth variant="outlined" sx={{
                maxWidth: 'auto',
                color: 'formcolor.text', borderColor: 'tablecolor.border',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }} onClick={handleRejectedSubmit}>
                {isThirdRejectionAttempt ? 'Recommend for Rejection' : 'Send Back to Applicant'}
              </Button>
            </Grid>
          </Grid>

        </Box>
      </FormWrapper>
    </>
  );
};

export default AuditorControls;
