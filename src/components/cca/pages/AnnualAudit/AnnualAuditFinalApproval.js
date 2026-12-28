import React, { useEffect, useState } from "react";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import showAlert from "../../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../../global/common/LoaderProgress";
import { approveButton, rejectButton } from "../../../global/common/decisionButtonStyles";
import useAnnualAuditRoute from "../../../global/util/useAnnualAuditRoute";
import AnnualAuditService from "../../../../service/AnnualAuditService/AnnualAuditService";
import AnnualAuditReviewDetails, { showError } from "../../../ReviewCommitteePage/AnnualReviewNCReport/AnnualAuditReviewDetails";
import { RemarksSection } from "../../../ReviewCommitteePage/ncReviewParts";

const LIST_PAGE = "/cca/uploadannualundertakings";

/**
 * CCA's final decision on an annual audit the Review Committee approved: the eSigned audit report,
 * the licensee's eSigned acceptance form and the committee's remarks, then Approve or Send Back.
 */
const AnnualAuditFinalApproval = () => {
  const { userName: applicantUserName } = useAnnualAuditRoute();
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(false);
  const [committeeRemarks, setCommitteeRemarks] = useState([]);

  useEffect(() => {
    AnnualAuditService.getAllShortComming(applicantUserName)
      .then(({ data }) => setCommitteeRemarks((data || []).filter((record) => record.remarks)))
      .catch(() => showError("Unable to load the review committee's remarks. Please refresh the page."));
  }, [applicantUserName]);

  const decide = (question, request, successMessage) => showAlert({
    messageTitle: "Confirm",
    messageContent: question,
    confirmText: "Yes",
    closeText: "No",
    onConfirm: () => {
      const formData = new FormData();
      formData.append("applicantUserName", applicantUserName);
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
    },
  });

  return (
    <>
      <LoaderProgress open={isLoading} />
      <AnnualAuditReviewDetails applicantUserName={applicantUserName} setLoading={setLoading}>
        {committeeRemarks.length > 0 && (
          <RemarksSection title="Review Committee Remarks" titleId="committeeRemarksTitle" items={committeeRemarks} getFile={() => null} />
        )}

        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 1.5, mt: 3, pt: 2, borderTop: 1, borderColor: "tablecolor.border" }}>
          <Button type="button" variant="outlined" color="inherit" sx={{ mr: 'auto', minWidth: 110, borderColor: "tablecolor.border" }} onClick={() => navigate(LIST_PAGE)}>Back</Button>
          <Button
            type="button"
            variant="contained"
            sx={rejectButton}
            onClick={() => decide(
              "The annual audit will be sent back to the licensee to re-fill the NC report. Continue?",
              AnnualAuditService.ccaSendBackToApplicant,
              "Annual Audit Sent Back to the Licensee Successfully."
            )}
          >
            Send Back to Licensee
          </Button>
          <Button
            type="button"
            variant="contained"
            sx={approveButton}
            onClick={() => decide(
              "The annual audit will be approved and marked as completed. Continue?",
              AnnualAuditService.ccaFinalApproval,
              "Annual Audit Approved Successfully. The annual audit is now completed."
            )}
          >
            Approve Annual Audit
          </Button>
        </Box>
      </AnnualAuditReviewDetails>
    </>
  );
};

export default AnnualAuditFinalApproval;
