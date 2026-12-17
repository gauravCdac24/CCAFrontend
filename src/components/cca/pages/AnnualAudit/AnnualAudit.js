import AnnualAuditScheduleListTable from '../../../global/util/AnnualAuditScheduleListTable';

const AnnualAudit = () => (
    <AnnualAuditScheduleListTable
        role="CCA"
        contextId="CCA"
        detailRouteSuffix="uploadannualundertakings/annualauditreports"
        actionRouteSuffixes={{ REVIEW_REJECTION: 'uploadannualundertakings/annualauditrejection' }}
        relevantActions={['REVIEW_REJECTION', 'APPROVE_SCOPE', 'VIEW']}
        showSerialNo
    />
);

export default AnnualAudit;
