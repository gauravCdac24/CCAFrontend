import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AnnualAuditScheduleListTable from '../../global/util/AnnualAuditScheduleListTable';
import ActionButton from '../../global/common/ActionButton';
import AuditService from '../../../service/AuditService/AuditService';
import { encrypt } from '../../global/util/EncryptDecrypt';

// As for a fresh application: the auditor reviews Annexure A2 once CCA has approved the agency.
const ANNEXURE_REVIEW_STATUSES = ['approvefromcca', 'ncactiontakenbyapplicant'];
const toKey = (status) => String(status || '').replace(/[\s_-]+/g, '').toLowerCase();

const AnnualAudit = () => {
    const navigate = useNavigate();
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
    // "userName,auditScheduleId" of each annual audit whose Annexure A2 still awaits auditor remarks.
    const [annexurePending, setAnnexurePending] = useState(() => new Set());

    useEffect(() => {
        AuditService.getAllAuditorMain()
            .then((response) => {
                const annexures = Array.isArray(response.data) ? response.data : [];
                setAnnexurePending(
                    new Set(
                        annexures
                            .filter((item) => item.auditScheduleId)
                            .map((item) => `${item.userName},${item.auditScheduleId}`)
                    )
                );
            })
            .catch(() => setAnnexurePending(new Set()));
    }, []);

    const renderAnnexureRemarks = (row) => {
        const key = `${row.userName},${row.auditScheduleId}`;
        if (!annexurePending.has(key) || !ANNEXURE_REVIEW_STATUSES.includes(toKey(row.auditStatus))) {
            return null;
        }
        return (
            <ActionButton
                label="Fill Annexure Remarks"
                color="success"
                onClick={() =>
                    navigate(`${routeRootPath}/uploadundertaking/annexurea/${encodeURIComponent(encrypt(key))}`)
                }
            />
        );
    };

    return (
        <AnnualAuditScheduleListTable
            role="AUDIT_AGENCY"
            detailRouteSuffix="uploadannualundertaking/annualauditreport"
            relevantActions={['SUBMIT_UNDERTAKING', 'VIEW']}
            renderExtraActions={renderAnnexureRemarks}
            showSerialNo
        />
    );
};

export default AnnualAudit;
