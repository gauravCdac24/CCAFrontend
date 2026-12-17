const applicantOf = (selection) =>
    selection?.appAuditId?.applicantUserName
    ?? selection?.licenseeAuditId?.applicantUserName
    ?? selection?.aplicantUserName;

/** The audit agency currently selected by the applicant (their latest active selection). */
const findApplicantAuditAgency = (agencies, selections, applicantUserName) => {
    if (!Array.isArray(agencies) || !Array.isArray(selections) || !applicantUserName) {
        return undefined;
    }
    const [latest] = selections
        .filter((selection) => selection?.status === 'Active' && applicantOf(selection) === applicantUserName)
        .sort((a, b) => b.agencySelectionId - a.agencySelectionId);
    // Older annual audit rows keep the agency id in auditAgencyName
    const agencyId = latest?.auditAgencyId || latest?.auditAgencyName;
    return agencyId ? agencies.find((agency) => String(agency?.auditAgencyId) === String(agencyId)) : undefined;
};

export default findApplicantAuditAgency;
