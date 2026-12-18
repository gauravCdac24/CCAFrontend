import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AnnualAuditScheduleListTable from '../../../global/util/AnnualAuditScheduleListTable';
import { encrypt } from '../../../global/util/EncryptDecrypt';
import AcceptanceFormActions, { isSentForReview } from './AcceptanceFormActions';

const AgencySelection = () => {
    const navigate = useNavigate();
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);

    const handleAction = (row, actionKey) => {
        if (!row?.userName || !row?.auditScheduleId) {
            return;
        }
        const routeId = `${row.userName},${row.auditScheduleId}`;
        const encryptedId = encodeURIComponent(encrypt(routeId));
        if (actionKey === 'ESIGN_REPORT') {
            navigate(`${routeRootPath}/agencyselection/esignauditreport/${encryptedId}`);
            return;
        }
        navigate(`${routeRootPath}/agencyselection/selectauditagency/${encryptedId}`, {
            state: {
                readOnly: row.readOnly === true && actionKey === 'VIEW',
                auditScheduleId: row.auditScheduleId,
            },
        });
    };

    return (
        <AnnualAuditScheduleListTable
            role="LICENSEE"
            licenseLookup="single"
            detailRouteSuffix="agencyselection/selectauditagency"
            // After the licensee's eSign the audit is with the committee and CCA: nothing to open here.
            relevantActions={(row) =>
                isSentForReview(row.auditStatus) ? [] : ['SELECT_AGENCY', 'UPDATE_AGENCY', 'VIEW']
            }
            renderExtraActions={(row) => <AcceptanceFormActions row={row} />}
            onCustomAction={handleAction}
        />
    );
};

export default AgencySelection;
