import { useState, useEffect } from 'react';
import { encrypt } from '../../../../global/util/EncryptDecrypt';
import AuditAgency from '../../../../../service/AdminService/AuditAgency';
import ActionButton from '../../../../global/common/ActionButton';

const ActionCell = ({ auditAgencyId, params, ViewssAuditAgencyDetails, AuditAgencysDetails }) => {
    const [showPreviewIcon, setShowPreviewIcon] = useState(false);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const statusResponse = await AuditAgency.getAuditAgencyList();
                const encryptedAuditAgencyId = encrypt(auditAgencyId);

                // Check if the userId matches the encryptedAuditAgencyId
                const matchingStatus = statusResponse.data.find(item => item.userId === encryptedAuditAgencyId);

                if (matchingStatus) {
                    setShowPreviewIcon(true); // Show the PreviewIcon if there is a match
                } else {
                    setShowPreviewIcon(false); // Otherwise, don't show it
                }
            } catch (err) {
                console.error('Error fetching audit agency status:', err);
            }
        };

        fetchStatus();
    }, [auditAgencyId]);

    return (
        <>
            {showPreviewIcon ? (
                <ActionButton
                    label="View"
                    color="info"
                    onClick={() => AuditAgencysDetails(params.id)}
                />
            ) : (
                <ActionButton
                    label="View"
                    color="success"
                    onClick={() => ViewssAuditAgencyDetails(params.id)}
                />
            )}
        </>
    );
};

export default ActionCell;
