import AnnualAuditScheduleListTable from '../../../global/util/AnnualAuditScheduleListTable';

const AnnualAudit = () => (
    <AnnualAuditScheduleListTable
        role="CCA"
        contextId="CCA"
        detailRouteSuffix="uploadannualundertakings/annualauditreports"
        actionRouteSuffixes={{
            REVIEW_REJECTION: 'uploadannualundertakings/annualauditrejection',
            FINAL_APPROVAL: 'uploadannualundertakings/annualauditfinalapproval',
        }}
        relevantActions={['REVIEW_REJECTION', 'FINAL_APPROVAL', 'APPROVE_SCOPE']}
        hideRowsWithoutAction
        showSerialNo
    />
);

export default AnnualAudit;
