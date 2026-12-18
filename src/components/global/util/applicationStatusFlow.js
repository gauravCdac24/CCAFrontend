/** Stages of getting a license, in order. */
export const APPLICATION_STATUS_FLOW = [
  "Application Form",
  "Fee Payment",
  "Payment Verification",
  "Application Scrutiny",
  "CCA Review",
  "Audit",
  "In-Principle Approval",
  "License Issuance",
];

/**
 * A new application's two edit statuses differ only in spelling: the review committee's send-back
 * is stored as "Edit Upon Review", the applicant's resubmission as "Edit_Upon_Review".
 */
const RESUBMITTED_STATUS = "Edit_Upon_Review";
const RESUBMITTED_LABEL = "Resubmitted – Under Review";

/** The status as stored, except that a resubmitted new application gets a readable name. */
export const getApplicationStatusText = (status) =>
  status === RESUBMITTED_STATUS ? RESUBMITTED_LABEL : status;

/**
 * Every status the license service stores, in workflow order:
 * [stored status, what to show, index in APPLICATION_STATUS_FLOW, what happens next]
 */
const STATUSES = [
  ["pending", "Application Form Pending", 0, "Applicant to Submit Application"],
  ["Submitted", "Application Submitted", 1, "Fee Payment by Applicant"],
  ["Application Submitted", "Application Submitted", 1, "Fee Payment by Applicant"],
  ["Fee Payment", "Fee Payment", 1, "Upload of Payment Proof by Applicant"],
  ["Payment Proof Rejected", "Payment Proof Rejected", 1, "Upload of Corrected Payment Proof by Applicant"],
  ["PaymentProof Recieved", "Payment Proof Received", 2, "Payment Verification by CCA Officer"],
  ["underReview", "Under Review", 3, "Application Scrutiny by Review Committee"],
  ["Edit Upon Review", "Edit Upon Review", 3, "Corrections by Applicant"],
  ["Approved From Review", "Approved by Review Committee", 4, "Review by CCA"],
  ["Recommended Reject For Review", "Recommended for Rejection by Review Committee", 4, "Review by CCA"],
  ["Send To Rejection", "Sent for Rejection", 4, "Decision on Rejection by CCA"],
  ["RECOMANDED_FOR_AUDIT", "Recommended for Audit", 5, "Audit Agency Selection by Applicant"],
  ["Agency Selection", "Audit Agency Selected", 5, "Undertaking Submission by Audit Agency"],
  ["Recomanded For Audit Agency", "Audit Agency Undertaking Submitted", 5, "Approval of Audit Agency by CCA"],
  ["Approve From CCA", "Audit Agency Approved by CCA", 5, "Audit by Audit Agency"],
  ["NC Issued By Auditor", "NC Issued by Auditor", 5, "Action on NC by Applicant"],
  ["NC Action taken By Applicant", "NC Action Taken by Applicant", 5, "NC Verification and Report eSign by Audit Agency"],
  ["Pending Audit Acceptance", "Pending Audit Acceptance", 5, "Acceptance of Audit Report by Applicant"],
  ["Review Audit Report", "Review of Audit Report", 5, "Audit Report Review by Audit Agency"],
  ["Review NC Report", "Review of NC Report", 5, "NC Report Review by Review Committee"],
  ["Pending CCA Approval", "Pending CCA Approval", 5, "Final Approval of Annual Audit by CCA"],
  ["RECOMMENDED_IN_PRINCIPLE_APPROVAL", "Recommended for In-Principle Approval", 6, "In-Principle Approval by CCA"],
  ["IN_PRINCIPLE_APPROVAL_GRANTED", "In-Principle Approval Granted", 6, "Upload of Bank Guarantee, Agreement & CSR by Applicant"],
  ["DOCUMENT_SUBMITTED_FOR_LICENSE", "Documents Submitted for License", 7, "Bank Guarantee Verification by CCA Officer"],
  ["BANK_GUARANTEE_PROOF_UPLOADED", "Bank Guarantee Proof Uploaded", 7, "License Details Entry by Admin"],
  ["LICENSE_DETAILS_SENT_TO_ADMIN", "License Details Sent Back to Admin", 7, "License Details Correction by Admin"],
  ["LICENSE_DETAILS_PENDING_CCA_REVIEW", "License Details Pending CCA Review", 7, "License Issuance by CCA"],
  ["LICENSE_ISSUED", "License Issued", 7, "Completed"],
  ["Application Rejected", "Application Rejected", 4, "None (Application Closed)"],
  ["Rejected", "Application Rejected", 4, "None (Application Closed)"],
];

/** The services store the same status with different spacing, underscores and case. */
const toKey = (status) =>
  String(status || "")
    .replace(/%20/g, " ")
    .replace(/[\s_-]+/g, "")
    .toLowerCase();

const STATUS_BY_KEY = new Map(
  STATUSES.map(([status, label, stage, nextStep]) => [toKey(status), { label, stage, nextStep }])
);

const RESUBMITTED = { label: RESUBMITTED_LABEL, stage: 3, nextStep: "Application Scrutiny by Review Committee" };

const findStatus = (status) =>
  status === RESUBMITTED_STATUS ? RESUBMITTED : STATUS_BY_KEY.get(toKey(status));

/** False for anything that is not a workflow status, such as a record's own Active / Inactive flag. */
export const isWorkflowStatus = (status) => Boolean(findStatus(status));

/** Index in APPLICATION_STATUS_FLOW of the stage a status belongs to. */
export const getActiveStepIndex = (status) => findStatus(status)?.stage ?? 0;

/** Readable name of a status; one that is not listed is shown as it is stored. */
export const getStatusLabel = (status) => findStatus(status)?.label || status || "-";

/** What has to happen after a status. */
export const getNextStepLabel = (status) => findStatus(status)?.nextStep || "-";

export const isLicenseIssuedStatus = (status) => toKey(status) === "licenseissued";
