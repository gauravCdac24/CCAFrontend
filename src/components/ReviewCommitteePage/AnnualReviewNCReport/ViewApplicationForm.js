import AnnualAuditScheduleListTable from '../../global/util/AnnualAuditScheduleListTable';

// The committee only acts on audits waiting for its review; every other status is hidden.
const isAwaitingCommitteeReview = (row) =>
    String(row.auditStatus || '').replace(/[\s_-]+/g, '').toLowerCase() === 'reviewncreport';

const ViewApplicationForm = () => (
    <AnnualAuditScheduleListTable
        role="REVIEW_COMMITTEE"
        contextId="REVIEW_COMMITTEE"
        detailRouteSuffix="reviewannualncreport/reviewannualncreports"
        relevantActions={['REVIEW', 'VIEW']}
        rowFilter={isAwaitingCommitteeReview}
        showSerialNo
    />
);

export default ViewApplicationForm;
