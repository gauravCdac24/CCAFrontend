import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import useAnnualAuditRoute from "../../global/util/useAnnualAuditRoute";
import MinimumAttempt from "../../../service/AdminService/MinimumAttempt";
import AnnualAuditService from "../../../service/AnnualAuditService/AnnualAuditService";
import { ReviewerDecision } from "../ncReviewParts";
import AnnualAuditReviewDetails, { showError } from "./AnnualAuditReviewDetails";

const LIST_PAGE = "/applicationreviewcommittee/reviewannualncreport";

/** Rejections count towards the last attempt; approvals and those CCA has reset do not. */
const isCommitteeRejection = (record) => !["COMMITTEE_APPROVAL", "CCA_RESET"].includes(record.shortcomings);

const AuditorControls = () => {
  const { userName: applicantUserName } = useAnnualAuditRoute();
  const navigate = useNavigate();
  const remarksRef = useRef(null);
  const [isLoading, setLoading] = useState(false);
  const [maxAttempts, setMaxAttempts] = useState(null);
  const [previousReviews, setPreviousReviews] = useState(0);
  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");

  const isFinalRejection = maxAttempts != null && maxAttempts <= previousReviews;

  useEffect(() => {
    AnnualAuditService.getAllShortComming(applicantUserName)
      .then(({ data }) => setPreviousReviews((data || []).filter(isCommitteeRejection).length))
      .catch((error) => console.error("Error fetching earlier reviews:", error));
    MinimumAttempt.getAllActiveMinimumAttemptList()
      .then(({ data }) => setMaxAttempts(data?.[data.length - 1]?.applicationAudit ?? null))
      .catch((error) => console.error("Error fetching the minimum attempts:", error));
  }, [applicantUserName]);

  const submit = (request, fields, successMessage) => {
    const formData = new FormData();
    formData.append("remarks", remarks);
    formData.append("applicantUserName", applicantUserName);
    Object.entries(fields).forEach(([name, value]) => formData.append(name, value));

    setLoading(true);
    request(formData)
      .then(() => showAlert({
        messageTitle: "Success",
        messageContent: successMessage,
        confirmText: "Ok",
        onConfirm: () => { window.location.href = LIST_PAGE; },
      }))
      .catch((error) => showError(error.response?.data?.message || "Request failed. Please try again later."))
      .finally(() => setLoading(false));
  };

  const handleReject = () => {
    if (!remarks.trim()) {
      setRemarksError(isFinalRejection
        ? "Please enter remarks before recommending rejection."
        : "Please enter remarks before sending back to the applicant.");
      remarksRef.current?.focus();
      return;
    }
    showAlert({
      messageTitle: "Confirm",
      messageContent: isFinalRejection
        ? "This is the final committee rejection. The application will be sent to CCA for rejection approval. Continue?"
        : "The application will be sent back to the applicant to re-fill the NC report. Continue?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: () => submit(
        AnnualAuditService.changeTheStatusRejected,
        { isreject: isFinalRejection },
        isFinalRejection
          ? "Application Recommended for Rejection Successfully."
          : "NC Report Sent Back to Applicant Successfully."
      ),
    });
  };

  const handleApprove = () => {
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure you want to submit?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: () => submit(
        AnnualAuditService.changeTheStatusApprove,
        {},
        "Annual Audit Report and Acceptance Letter Approved Successfully. The annual audit has been sent to CCA for final approval."
      ),
    });
  };

  return (
    <>
      <LoaderProgress open={isLoading} />
      <AnnualAuditReviewDetails applicantUserName={applicantUserName} setLoading={setLoading}>
        <ReviewerDecision
          remarks={remarks}
          remarksError={remarksError}
          remarksRef={remarksRef}
          isFinalRejection={isFinalRejection}
          onRemarksChange={(event) => { setRemarksError(""); setRemarks(event.target.value); }}
          onBack={() => navigate(LIST_PAGE)}
          onReject={handleReject}
          onApprove={handleApprove}
        />
      </AnnualAuditReviewDetails>
    </>
  );
};

export default AuditorControls;
