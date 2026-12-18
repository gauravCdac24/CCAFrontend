import AnnualAuditScheduleListTable from '../../global/util/AnnualAuditScheduleListTable';

// Only audits waiting for the auditor to verify the licensee's NC action; once the report is
// submitted ("Pending Licensee eSign" and later) there is nothing left to do here.
const isAwaitingNcVerification = (row) =>
    String(row.auditStatus || '').replace(/[\s_-]+/g, '').toLowerCase() === 'ncactiontakenbyapplicant';

const AnnualAudit = () => (
    <AnnualAuditScheduleListTable
        role="AUDIT_AGENCY"
        detailRouteSuffix="ncreports/nccloserreports"
        relevantActions={['VERIFY_NC', 'VIEW']}
        rowFilter={isAwaitingNcVerification}
        showSerialNo
    />
);

export default AnnualAudit;
