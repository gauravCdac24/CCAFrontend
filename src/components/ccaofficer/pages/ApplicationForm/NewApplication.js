import { useEffect, useMemo, useRef, useState } from 'react';
import ClientService from '../../../../service/NewLicenseService/ClientService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import CustomTable from '../../../global/util/CustomTable';
import ApplicationTypeService from '../../../../service/AdminService/ApplicationType'
import IndividualViewData from '../../../applicant/pages/ApplicationForm/IndividualViewData';
import FirmViewData from '../../../applicant/pages/ApplicationForm/FirmViewData';
import GovernmentViewData from '../../../applicant/pages/ApplicationForm/GovernmentViewData';
import BankGuranteeProof, { findGrantApprovalValue } from '../BankGuaranteeProofDoc/BankGuaranteeProof';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import { hasLicenseAction } from '../../../global/util/licenseAcquisitionWorkflow';
import ActionButton from '../../../global/common/ActionButton';
import downloadIssuanceDocuments from '../../../global/util/downloadIssuanceDocuments';

// Remembers downloaded applications for this browser tab, so a refresh keeps the submit button.
const DOWNLOADED_KEY = 'ccaOfficeDownloadedIssuanceDocuments';

const readDownloadedIds = () => {
    try {
        const ids = JSON.parse(sessionStorage.getItem(DOWNLOADED_KEY));
        return Array.isArray(ids) ? ids : [];
    } catch (err) {
        return [];
    }
};

const NewApplication = () => {
    const [allApplicationList, setAllApplicationList] = useState([]);
    const [allApplicationType, setAllApplicationType] = useState([]);

    const [downloadedIds, setDownloadedIds] = useState(readDownloadedIds);
    const [downloadingId, setDownloadingId] = useState(null);

    const ref = useRef();


    const getApplicationDetails = async () => {
        try{
            const [applicationTypes, applicationList] = await Promise.all([
                ApplicationTypeService.getAllApplicationTypeList(),
                ClientService.getAllAppWithRequiredDocuments()
            ]);

            const list = applicationList.data.map((obj, index) => {
                obj['id'] = index + 1;
                obj['applicationInitiatedOn'] = dateFormatter(obj.applicationInitiatedOn);
                obj['statusInitiatedOn'] = dateFormatter(obj.statusInitiatedOn);
                obj['applicationType'] = (applicationTypes.data.find(item=>item.appTypeMasterId===parseInt(obj.applicationType)))?.appType || 'NA'
                return obj;
            });
            setAllApplicationList(list);
            setAllApplicationType(applicationTypes.data);

        }catch(err){
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Error fetching application list. Please try again later.',
                confirmText: 'OK',
            });
        }

    }




    const downloadDocuments = async (username, intentAppId) => {
        setDownloadingId(intentAppId);
        try {
            await downloadIssuanceDocuments(username, intentAppId);
            const ids = [...new Set([...readDownloadedIds(), intentAppId])];
            sessionStorage.setItem(DOWNLOADED_KEY, JSON.stringify(ids));
            setDownloadedIds(ids);
        } catch (err) {
            showAlert({
                messageTitle: 'Error',
                messageContent: err.isMissingDocument ? err.message : 'Error downloading the documents. Please try again later.',
                confirmText: 'OK',
            });
        } finally {
            setDownloadingId(null);
        }
    }

    const handleSubmitDocuments = () =>{
        ref.current.handleFormSubmit()
    }

    const handleResetForm = () =>{
        ref.current.handleReset()
    }

    const submitBankGuranteeProof = async (intentAppId, applicantUsername) => {
        let grantApprovalOn = '';
        const username = String(applicantUsername || '').trim();
        if (username) {
            try {
                const response = await ApplicationForm.getAllApplicationTimelineList(username);
                grantApprovalOn = findGrantApprovalValue(response.data);
            } catch (err) {
                grantApprovalOn = '';
            }
        }

        showAlert({
            messageTitle: 'Bank Guarantee Proof',
            messageContent: <BankGuranteeProof ref={ref} intentAppId={intentAppId} applicantUsername={username} grantApprovalOn={grantApprovalOn} refreshApplication={getApplicationDetails}/>,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            buttonOneText: "Submit",
            buttonTwoText: "Reset",
            onButtonOneClick: () => handleSubmitDocuments(),
            onButtonTwoClick: () => handleResetForm()

        })
    }




    
    const viewApplication = (username, apptype, status, intentAppId, allowedActions = []) =>{

        let component = null;
        switch (apptype) {
            case 'Individual':
                component = <IndividualViewData  userName={username}/>;
                
            break;  
            case 'Company':
            case 'Partnership Firm':
                component =  <FirmViewData  userName={username}/>;
            break;
            case 'Government Agency':
                component =  <GovernmentViewData  userName={username}/>;
            break;
            default:
                component = <>No Data Available</>
            break;
        }
                showAlert({
                    messageTitle: 'View Application',
                    messageContent: component,
                    buttonOneText: hasLicenseAction(allowedActions, 'VERIFY_BANK_GUARANTEE') ? 'Submit Bank Guarantee Proof' : 'Ok',
                    onButtonOneClick: hasLicenseAction(allowedActions, 'VERIFY_BANK_GUARANTEE') ? () => submitBankGuranteeProof(intentAppId, username) : undefined,
                    enableHeaderCloseBtn: true,
                    disableOutsideKeyDown: true,
                    maxWidth:'md',
                    fullWidth:true
        })

    
}



    useEffect(() => {
        getApplicationDetails();
    }, []);


    const columns =  [
            { field: 'id', headerName: 'Sl. No.', resizable: false },
            { field: 'applicationType', headerName: 'Application Type', resizable: false, width: 200},
            { field: 'applicantUserName', headerName: 'Applicant Username', resizable: false, width: 200},
            { field: 'acknowledgementNo', headerName: 'Acknowledgement Number', resizable: false, width: 200},
            { field: 'applicationInitiatedOn', headerName: 'Application Start Date', resizable: false, width: 200},
            { field: 'statusInitiatedOn', headerName: 'Recommended On', resizable: false, width: 200},

            {
                field: 'action',
                headerName: 'Action',
                resizable: false,
                flex: 1,
                minWidth: 220,
                sortable: false,
                renderCell: (params) => {
                    const { applicantUserName, applicationType, applicationCurrentStatus, intentAppId, allowedActions } = params.row;
                    const needsProof = hasLicenseAction(allowedActions, 'VERIFY_BANK_GUARANTEE');

                    if (needsProof && !downloadedIds.includes(intentAppId)) {
                        const isDownloading = downloadingId === intentAppId;
                        return (
                            <ActionButton
                                label={isDownloading ? 'Downloading...' : 'Download Bank Guarantee, CSR, Agreement, Cross Certification Arrangement'}
                                color="info"
                                disabled={downloadingId !== null}
                                onClick={() => downloadDocuments(applicantUserName, intentAppId)}
                            />
                        );
                    }

                    return (
                        <ActionButton
                            label={needsProof ? 'Submit Bank Guarantee Proof' : 'View'}
                            color="success"
                            onClick={() => viewApplication(applicantUserName, applicationType, applicationCurrentStatus, intentAppId, allowedActions)}
                        />
                    );
                },
            },
        ]
        
    

    return (
        <>
            <CustomTable columns={columns} rows={allApplicationList} hideColumnsForExport={['Action']} pageSizeOptions={[10, 25, 50, 100]} />
        </>
    );
};

export default NewApplication;
