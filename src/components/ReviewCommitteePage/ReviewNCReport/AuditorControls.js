import React, { useEffect, useRef, useState } from "react";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import FormWrapper from "../../global/util/FormWrapper";
import { useNavigate, useParams } from "react-router-dom";
import { decrypt } from "../../global/util/EncryptDecrypt";
import AuditService from "../../../service/AuditService/AuditService";
import MinimumAttempt from "../../../service/AdminService/MinimumAttempt";
import dateFormatter from "../../global/util/DateFormatter";
import { ACCEPTANCE_LETTER_CARD, DocumentsSection, RemarksSection, ReviewerDecision, useDocumentViewer } from '../ncReviewParts';

const REPORT = {
  title: 'Final eSigned Report',
  description: 'Audit report signed by the audit agency',
  fileName: 'FinalReviewAuditReport.pdf',
  load: AuditService.getFinalReviewReportBlob,
  getError: (error, action) => error?.message || `Unable to ${action} the Final eSigned Report.`,
};

const ACCEPTANCE_LETTER = { ...ACCEPTANCE_LETTER_CARD, load: AuditService.getAcceptanceLetterBlob };

const AuditorControls = () => {
  const { id } = useParams();
  const ApplicantUserName = decrypt(id);
  const navigate = useNavigate();
  const remarksRef = useRef(null);
  const [remarksError, setRemarksError] = useState("");
  const [isLoading, setLoading] = useState(false);
  const { viewDocument, downloadDocument, documentDialog } = useDocumentViewer(ApplicantUserName, setLoading);
  const [radioValue, setRadioValue] = useState({
    compliance: "",
    applicantUserName: ApplicantUserName,
    creteriaId: '',
    remarks: '',
    isreject: false,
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
        <DocumentsSection documents={[REPORT, ACCEPTANCE_LETTER]} onView={viewDocument} onDownload={downloadDocument} />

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

        <ReviewerDecision
          remarks={radioValue.remarks}
          remarksError={remarksError}
          remarksRef={remarksRef}
          isFinalRejection={isThirdRejectionAttempt}
          onRemarksChange={handleChange}
          onBack={() => navigate('/applicationreviewcommittee/ncreport')}
          onReject={handleRejectedSubmit}
          onApprove={handleApprovedSubmit}
        />
      </FormWrapper>

      {documentDialog}
    </>
  );
};

export default AuditorControls;
