import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Grid, Switch, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import CustomTable from '../../../global/util/CustomTable';
import { useNavigate } from 'react-router-dom';
import { encrypt,decrypt } from '../../../global/util/EncryptDecrypt';
import RoleService from '../../../../service/AdminService/RoleService';
import ViewDetailsApplicationForm from './ViewDetailsApplicationForm';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import AuditService from '../../../../service/AuditService/AuditService';
import EsignService from '../../../../service/EsignService/EsignService';
import AuditAcceptanceService from '../../../../service/AdminService/AuditAcceptanceService';
import { useDispatch, useSelector } from 'react-redux';
import AddApplicationForm from './AddApplicationForm';
import ApplicationType from '../../../../service/AdminService/ApplicationType';
import IndividualViewData from './IndividualViewData';
import FirmViewData from './FirmViewData';
import GovernmentViewData from './GovernmentViewData';
import IntentService from '../../../../service/AdminService/IntentService';
import { setApplicationDetails } from '../../../../store/LicenseApplication/Reducer';
import UploadDocuments from '../InPrincipleApproval/UploadDocuments';
import AuditAgencySelection from '../AuditAgencySelection/AuditAgencySelection';
import ChecklistIcon from '@mui/icons-material/Checklist';
import Esign from '../../../global/pages/Esign';
import CallComponent from '../../../global/common/CallComponent/CallComponent';
import LoaderProgress from '../../../global/common/LoaderProgress';
import GovernmentAgencyForm from '../../../../service/NewLicenseService/GovernmentAgencyForm';
import FirmApplicationForm from '../../../../service/NewLicenseService/FirmApplicationForm';
import PaymentProof from './PaymentProof';
import dayjs from 'dayjs';
import LicenseIssuanceService from '../../../../service/LicenseIssuanceService/LicenseIssuanceService';
import printApplicationPreview from '../../../global/util/printApplicationPreview';
import OfflinePaymentPage from '../../../applicant/pages/ApplicationForm/OfflinePaymentPage';
import RenewApplicationForm from '../../../../service/RenewLicenseService/ApplicationForm';
import ActionButton from '../../../global/common/ActionButton';

const calendarDay = (value) => {
    if (value == null || value === '') {
        return null;
    }
    if (Array.isArray(value) && value.length >= 3) {
        const parsed = dayjs(new Date(Number(value[0]), Number(value[1]) - 1, Number(value[2])));
        return parsed.isValid() ? parsed.startOf('day') : null;
    }
    if (typeof value === 'string') {
        const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (iso) {
            const parsed = dayjs(new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
            return parsed.isValid() ? parsed.startOf('day') : null;
        }
        const dmy = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (dmy) {
            const parsed = dayjs(new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1])));
            return parsed.isValid() ? parsed.startOf('day') : null;
        }
    }
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed.startOf('day') : null;
};

const extensionClosesAt = (extensionUntil) => {
    const start = calendarDay(extensionUntil);
    if (!start) {
        return null;
    }
    return start.add(1, 'day').startOf('day');
};

const isBeforeExtensionClose = (extensionUntil, now) => {
    const closesAt = extensionClosesAt(extensionUntil);
    return closesAt != null && now.isBefore(closesAt);
};

const ViewApplicationForm = () => {
    const [allApplicationFormList, setAllApplicationFormList] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const [isAppTypeFound, setAppTypeFound] = useState(false);
    const label = { inputProps: { 'aria-label': 'Switch' } };
    const navigate = useNavigate();
    const rolePath = useSelector((state)=>state.jwtAuthentication.rolePath);

    const userName = useSelector((state) => state.jwtAuthentication.username);
    const signerName = useSelector((state) => state.jwtAuthentication.name);
    const acceptanceFileInputRef = useRef(null);
    const [acceptanceLetterStatus, setAcceptanceLetterStatus] = useState('NONE');
    const [isLetterBusy, setLetterBusy] = useState(false);
    const [allApplicationTypeList, setAllApplicationTypeList] = useState([]);



    //------Manish
    const ref = useRef();

    const handleUploadSubmit = () =>{
        ref.current.handleFormSubmit();
    }

    const handleUploadReset = () => {
        ref.current.handleReset();
    }


    const handleAddAuditAgencySubmit = () =>{
        ref.current.handleSubmit();
    }

    const handleAddAuditAgencyReset = () => {
        ref.current.handleReset();
    }

    //---------------
    const prevApplicationTypeListRef = useRef(); // Reference to store previous state

    useEffect(() => {
        console.log("Updated Application Type List:", allApplicationTypeList);
    }, [allApplicationTypeList]);

    const getAllApplicationType = () => {
        ApplicationType.getAllApplicationTypeList()
            .then((response) => {
                console.log("Fetched Application Type list:", response.data);

                if (Array.isArray(response.data)) {
                    // Check if the new data is different from the old state
                    if (JSON.stringify(response.data) !== JSON.stringify(allApplicationTypeList)) {
                        setAllApplicationTypeList(() => {
                            return response.data.map((obj, index) => {
                                const formattedCreated = dateFormatter(obj.created);
                                const formattedUpdated = dateFormatter(obj.updated);
                                obj['id'] = index + 1;
                                obj['created'] = formattedCreated;
                                obj['updated'] = formattedUpdated;
                                return obj;
                            });
                        });
                    } else {
                        console.log("Data has not changed, skipping state update.");
                    }
                } else {
                    console.error("Response data is not an array:", response.data);
                }
            })
            .catch((err) => {
                console.error("Error fetching Application Type list:", err);
            })
            .finally(() => {
                setAppTypeFound(true);
            });
    };

    // Call getAllApplicationType() once when the component is mounted
    useEffect(() => {
        getAllApplicationType();
    }, []);
        


    const getAllApplicationForm = () => {
       
        ApplicationForm.getApplicationDetailsFormByUsername(userName)
            .then((response) => {
                const intentApp = response.data.intentApp;
                const workflow = response.data.workflow || {};
                console.log("-=---->",allApplicationTypeList)
                if (intentApp) {
                    const matchedType = allApplicationTypeList.find(
                        (type) => type.appTypeMasterId === parseInt(intentApp.appTypeMasterId)
                      );
                      const applicationType = matchedType ? matchedType.appType : 'Unknown Type';
                     
                        let counter = 1;

                    const formattedIntentApp = {
                        id: counter++,
                        created: dateFormatter(intentApp.created),
                        updated: dateFormatter(intentApp.updated),
                        status: intentApp.applicationStatus,
                        applicationType: applicationType, // Set the application type name
                        //------Manish
                        intentAppId: intentApp.intentAppId,
                        allowedActions: workflow.allowedActions || [],
                    };
    
                   
                    setAllApplicationFormList([formattedIntentApp]); 
                }
            })
            .catch((err) => {
               // setAllApplicationFormList([]); 
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getAllApplicationForm();
    }, [allApplicationTypeList]);

   

    const changeApplicationFormStatus = (id) => {
        setLoading(true);
        RoleService.changeRoleStatus((id))
            .then((response) => {
               // getAllApplicationForm(); //Refresh
            })
            .catch((err) => {
                showAlert({
                    messageTitle: 'Error',
                    messageContent: 'Error changing country status. Please try again later.',
                    confirmText: 'OK',
                });
            })
            .finally(() => {
                setLoading(false);
            });
    };



    const viewApplicationForm = (applicationData) => {
        if (applicationData) {
            showAlert({
                messageTitle: 'View Application Form',
                messageContent: renderStepContent(applicationData),  // Pass applicationData to renderStepContent
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
                maxWidth:'md',
                fullWidth:true,
                headerButtonText: 'Print PDF',
                onHeaderButtonClick: async ({ contentElement }) => {
                    try {
                        await printApplicationPreview({
                            contentElement: contentElement(),
                            fetchFile: (appDocId) => ApplicationForm.viewFile(appDocId),
                            userName,
                            title: 'Renewal Application Form Preview',
                        });
                    } catch (error) {
                        showAlert({
                            messageTitle: 'Print PDF',
                            messageContent: error?.message || 'Unable to prepare the application for printing.',
                            confirmText: 'Ok',
                            enableHeaderCloseBtn: true,
                        });
                    }
                },
            });
        } else {
            showAlert({
                messageTitle: 'View Application Form',
                messageContent: 'Error in getting application details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };
    

    const [applicationType, setApplicationType] = useState({
        appTypeMasterId: '',
        appType: '',
    });
    const [activeStep, setActiveStep] = useState(0);
 
    const [steps, setSteps] = useState([]); // Store steps based on application type

    const dispatch = useDispatch();
    dispatch(setApplicationDetails({applicationType: applicationType.appTypeMasterId}))
    const [applicationTypeData, setApplicationTypeData] = useState({});

    useEffect(() => {
        setLoading(true);
        IntentService.getIntentByUserName(userName)
            .then(data => {
                const appData = data.data;
                setApplicationTypeData(appData);

                if (appData && appData.appTypeMasterId) {
                    const appTypeId = appData.appTypeMasterId.appTypeMasterId;
                    setApplicationType({
                        appTypeMasterId: appTypeId,
                        appType: appData.appTypeMasterId.appType,
                    });

                    // Set steps based on app type
                }

                setActiveStep(0);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching application types:", error);
                setLoading(false);
            });
    }, [userName]);

    const renderStepContent = (applicationData) => {
        //alert(applicationType.appTypeMasterId)
        switch (applicationType.appTypeMasterId) {
            
            case 1:
                return <IndividualViewData  userName={userName}/>;  // Pass data as props
            case 2:
            case 3:
                return <FirmViewData  userName={userName}/>;
            case 4:
                return <GovernmentViewData  userName={userName}/>;
            default:
                return <Typography variant="h6">Unknown step</Typography>;
        }
    };
    useEffect(() => {
        renderStepContent()
    }, []);

    const handleEditApplicationForm = () => {
        // Assuming you want to pass formDetails to the AddApplicationForm route
        navigate("/licensee/renewallicense/renewallicenses");
    };

    const editApplicationForm = (cid) => {
        const Role = allApplicationFormList.find((obj) => obj.id === cid);
        if (Role) {
            const encryptedId = encodeURIComponent(encrypt(Role.roleId));
            navigate(`/admin/applicant/editapplicationform/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'Edit Application Form',
                messageContent: 'Error in updating Role details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };


    //-------------Manish
    const uploadRequiredDocuments = (id) => {

        if(id === undefined)
            return;

        showAlert({
            messageTitle: 'Upload Required Documents',
            messageContent: <UploadDocuments intentAppId={id} ref={ref} refreshList={getAllApplicationForm}/>,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            buttonOneText: 'Submit',
            buttonTwoText: 'Reset',
            onButtonOneClick: ()=>handleUploadSubmit(),
            onButtonTwoClick: ()=>handleUploadReset()
        });

    }


    const selectAuditAgency = (userName) => {
   
        
        if (userName) {
            const encryptedId = encodeURIComponent(encrypt(userName));
            navigate(`${rolePath}/renewallicense/selectauditagency/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: ' NC Auditor Control',
                messageContent: 'Error in NC Auditor Control, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }

    }


    const auditorControls = (userName) => {
        
        
        if (userName) {
            const encryptedId = encodeURIComponent(encrypt(userName));
            navigate(`${rolePath}/renewallicense/auditordetails/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: ' NC Auditor Control',
                messageContent: 'Error in NC Auditor Control, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };


    const applicationAuditorControls = (userName) => {
        
       
        if (userName) {
            const encryptedId = encodeURIComponent(encrypt(userName));
            navigate(`${rolePath}/renewallicense/applicationauditordetails/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: ' NC Auditor Control',
                messageContent: 'Error in NC Auditor Control, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };


    const renderIndividualViewData = async(intentId) => {
        try {
            //alert(intentId)
             const response = await ApplicationForm.generatePdf(intentId);
             
             // Create a blob from the response data
             const blob = new Blob([response.data], { type: response.headers['content-type'] });
             
             // Create a link element
             const link = document.createElement('a');
             link.href = window.URL.createObjectURL(blob);
             
             // Extract the filename from the Content-Disposition header
             const contentDisposition = response.headers['content-disposition'];
 
             console.log(JSON.stringify(contentDisposition))
 
         
     
             link.setAttribute('download', "filename");
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
         } catch (error) {
             console.error('Error downloading file:', error);
         }
    };
    
    const renderFirmViewData = async(intentId) => {
        try {
           // alert(intentId)
             const response = await FirmApplicationForm.generatePdf(intentId);
             
             // Create a blob from the response data
             const blob = new Blob([response.data], { type: response.headers['content-type'] });
             
             // Create a link element
             const link = document.createElement('a');
             link.href = window.URL.createObjectURL(blob);
             
             // Extract the filename from the Content-Disposition header
             const contentDisposition = response.headers['content-disposition'];
 
             console.log(JSON.stringify(contentDisposition))
 
         
     
             link.setAttribute('download', "filename");
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
         } catch (error) {
             console.error('Error downloading file:', error);
         }
    };
    
    const renderGovernmentViewData = async(intentId) => {
        try {
           // alert(intentId)
             const response = await GovernmentAgencyForm.generatePdf(intentId);
             
             // Create a blob from the response data
             const blob = new Blob([response.data], { type: response.headers['content-type'] });
             
             // Create a link element
             const link = document.createElement('a');
             link.href = window.URL.createObjectURL(blob);
             
             // Extract the filename from the Content-Disposition header
             const contentDisposition = response.headers['content-disposition'];
 
             console.log(JSON.stringify(contentDisposition))
 
         
     
             link.setAttribute('download', "filename");
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
         } catch (error) {
             console.error('Error downloading file:', error);
         }
    };
    
    const handleDownload = (intentAppId) => {
        //alert(intentAppId)
        switch (applicationType.appTypeMasterId) {
            case 1:
                return renderIndividualViewData(intentAppId);
            case 2:
            case 3:
                return renderFirmViewData(intentAppId);
            case 4:
                return renderGovernmentViewData(intentAppId);
            default:
                return <Typography variant="h6">Unknown step</Typography>;
        }
    };

    const isPendingAuditAcceptance = (status) => {
        const normalized = String(status || '').trim().toLowerCase().replace(/_/g, ' ');
        return normalized.includes('pending audit acceptance');
    };

    const loadAcceptanceLetterStatus = () =>
        AuditService.getAcceptanceLetterStatus(userName)
            .then((response) => {
                setAcceptanceLetterStatus(
                    String(response?.data?.acceptanceLetterStatus || 'NONE').toUpperCase()
                );
            })
            .catch(() => setAcceptanceLetterStatus('NONE'));

    useEffect(() => {
        if (userName && isPendingAuditAcceptance(allApplicationFormList[0]?.status)) {
            loadAcceptanceLetterStatus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [allApplicationFormList, userName]);

    const handleAcceptanceFileSelected = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }
        if (!/\.pdf$/i.test(file.name)) {
            showAlert({
                messageTitle: 'Validation Error',
                messageContent: 'Please upload the acceptance letter as a PDF.',
                confirmText: 'Ok',
            });
            return;
        }
        setLetterBusy(true);
        try {
            await AuditService.uploadAcceptanceLetter(userName, file);
            await loadAcceptanceLetterStatus();
            showAlert({
                messageTitle: 'Success',
                messageContent: 'Acceptance letter uploaded. You can now eSign the letter.',
                confirmText: 'Ok',
            });
        } catch (error) {
            const message = error?.response?.data;
            showAlert({
                messageTitle: 'Error',
                messageContent: typeof message === 'string' && message
                    ? message
                    : 'Unable to upload the acceptance letter.',
                confirmText: 'Ok',
            });
        } finally {
            setLetterBusy(false);
        }
    };

    // The licensee signs only the uploaded acceptance letter, not the audit report.
    const startAcceptanceLetterEsign = async () => {
        setLetterBusy(true);
        try {
            const prepRes = await AuditService.prepareAcceptanceEsign(userName);
            const eSignedId = prepRes?.data?.eSignedId;
            if (!eSignedId) {
                throw new Error('Missing eSign record');
            }
            const letterRes = await AuditService.downloadUploadedAcceptanceLetter(userName);
            const pdfFile = new File([letterRes.data], 'AcceptanceLetter.pdf', { type: 'application/pdf' });
            CallComponent({
                component: (
                    <Esign
                        efile={pdfFile}
                        fullName={(signerName || userName).trim()}
                        maxFileSize={15}
                        serviceName="/audit-service"
                        serviceUrl="/download-final-esigned-report"
                        documentPath="/CoverLetter"
                        orgFileId={String(eSignedId).trim()}
                        redirectUrl={`${rolePath || '/licensee'}/renewallicense`}
                    />
                ),
            });
        } catch (error) {
            const message = error?.response?.data;
            showAlert({
                messageTitle: 'Error',
                messageContent: typeof message === 'string' && message
                    ? message
                    : 'Unable to start eSign for the acceptance letter.',
                confirmText: 'Ok',
            });
        } finally {
            setLetterBusy(false);
        }
    };

    const saveDownloadedFile = (data, contentType, fileName) => {
        const blob = new Blob([data], { type: contentType || 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

    const handleDownloadAuditReport = async () => {
        try {
            const metaRes = await AuditService.getEsignedDocumentId(userName);
            const data = metaRes?.data || {};
            const signerKey = String(data.signerKey || '').toUpperCase();
            const signedDocId = data.auditorSignedDocId
                || (signerKey !== 'ACCEPTANCE' ? data.signedDocId : null);
            if (!signedDocId) {
                showAlert({
                    messageTitle: 'Download Error',
                    messageContent: 'Signed audit report is not available.',
                    confirmText: 'Ok',
                });
                return;
            }
            const response = await EsignService.downloadEsignedDocument(signedDocId);
            const contentType = response.headers?.['content-type'] || 'application/pdf';
            if (String(contentType).includes('application/json') || String(contentType).includes('text/')) {
                showAlert({
                    messageTitle: 'Download Error',
                    messageContent: 'Signed audit report is not available.',
                    confirmText: 'Ok',
                });
                return;
            }
            saveDownloadedFile(
                response.data,
                String(contentType).includes('pdf') ? contentType : 'application/pdf',
                'AuditReport.pdf'
            );
        } catch (error) {
            console.error('Error downloading audit report:', error);
            showAlert({
                messageTitle: 'Download Error',
                messageContent: 'Failed to download the audit report.',
                confirmText: 'Ok',
            });
        }
    };

    const resolveWordAcceptanceFileName = (activeDoc, fileRes) => {
        const disposition = String(fileRes?.headers?.['content-disposition'] || '');
        const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
        const fromHeader = match?.[1]
            ? decodeURIComponent(match[1].replace(/"/g, '')).trim()
            : '';
        const rawName =
            fromHeader ||
            activeDoc?.fileName ||
            activeDoc?.documentName ||
            'AuditAcceptanceForm.docx';
        const lower = String(rawName).toLowerCase();
        if (lower.endsWith('.doc') || lower.endsWith('.docx')) {
            return rawName;
        }
        return `${String(rawName).replace(/\.[^.]+$/, '') || 'AuditAcceptanceForm'}.docx`;
    };

    const resolveWordAcceptanceContentType = (fileName, headerType) => {
        const type = String(headerType || '').split(';')[0].trim();
        if (type && !type.includes('application/pdf') && !type.includes('text/')) {
            return type;
        }
        return String(fileName).toLowerCase().endsWith('.doc')
            ? 'application/msword'
            : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    };

    const handleDownloadAuditAcceptanceForm = async () => {
        try {
            const listRes = await AuditAcceptanceService.getAllActiveDocuments();
            const activeList = Array.isArray(listRes?.data) ? listRes.data : [];
            if (!activeList.length) {
                showAlert({
                    messageTitle: 'Download Error',
                    messageContent: 'No active audit acceptance form is available.',
                    confirmText: 'Ok',
                });
                return;
            }
            const activeDoc = activeList[0];
            const fileRes = await AuditAcceptanceService.downloadFile(activeDoc.auditAcceptanceId, true);
            const fileName = resolveWordAcceptanceFileName(activeDoc, fileRes);
            saveDownloadedFile(
                fileRes.data,
                resolveWordAcceptanceContentType(fileName, fileRes.headers?.['content-type']),
                fileName
            );
        } catch (error) {
            console.error('Error downloading audit acceptance form:', error);
            showAlert({
                messageTitle: 'Download Error',
                messageContent: 'Failed to download the audit acceptance form.',
                confirmText: 'Ok',
            });
        }
    };
    

    const handleDDSubmit = () => {
        ref.current.handleSubmit();
    };

    const handleDDReset = () => {
        ref.current.handleReset();
    };

    const handlePaymentApplicationForm = (cid) => {
        showAlert({
            messageTitle: 'Application Payment',
            messageContent: (
                <OfflinePaymentPage
                    cid={cid}
                    ref={ref}
                    submitPayment={RenewApplicationForm.getApplicationPayment}
                    redirectPath="/licensee/renewallicense"
                />
            ),
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            buttonOneText: 'Submit',
            buttonTwoText: 'Reset',
            onButtonOneClick: () => handleDDSubmit(),
            onButtonTwoClick: () => handleDDReset(),
        });
    };



    // payment Proof

    const handleSubmitDocuments = () =>{
        ref.current.handleFormSubmit()
    }

    const handleResetForm = () =>{
        ref.current.handleReset()
    }

    const handlePaymentProofForm = (intentAppId) => {


        showAlert({
            messageTitle: 'Upload Payment Proof',
            messageContent: <PaymentProof ref={ref} intentAppId={intentAppId} refreshApplication={getAllApplicationType}/>,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            buttonOneText: "Submit",
            buttonTwoText: "Reset",
            onButtonOneClick: () => handleSubmitDocuments(),
            onButtonTwoClick: () => handleResetForm()

        })
    }
    const [licenseDetails, setLicenseDetails] = useState({});
    const [renewalWindow, setRenewalWindow] = useState(null);
    const [clock, setClock] = useState(() => Date.now());
 const getLicenseDetailsByUsername = () => {

       // setIsLoading(true);
        LicenseIssuanceService.getLicenseDetails()
            .then((res) => {
                setLicenseDetails(res.data || {});
            })
            .catch((err) => {

            })
            .finally(() => {
               // setIsLoading(false);
            })


    }

      useEffect(() => {
            getLicenseDetailsByUsername();
            LicenseIssuanceService.getRenewalWindowByUsername(userName)
                .then((res) => setRenewalWindow(res.data))
                .catch(() => setRenewalWindow(null));
        }, [userName])

    useEffect(() => {
        if (renewalWindow?.window !== 'EXTENDED' || renewalWindow.extensionUntil == null) {
            return undefined;
        }
        const closesAt = extensionClosesAt(renewalWindow.extensionUntil);
        if (!closesAt) {
            return undefined;
        }
        const delay = closesAt.diff(dayjs());
        if (delay <= 0) {
            return undefined;
        }
        const timer = setTimeout(() => setClock(Date.now()), Math.min(delay, 2147483647));
        return () => clearTimeout(timer);
    }, [renewalWindow]);

    const isRenewalAvailable = () => {
        const now = dayjs(clock);
        if (renewalWindow?.window === 'EXTENDED') {
            if (renewalWindow.extensionUntil == null) {
                return renewalWindow.canApply === true;
            }
            return isBeforeExtensionClose(renewalWindow.extensionUntil, now);
        }
        const expiry = licenseDetails && licenseDetails.expiryDate;
        if (expiry) {
            const expiryDay = calendarDay(expiry);
            if (expiryDay) {
                const daysUntilExpiry = expiryDay.diff(now.startOf('day'), 'day');
                if (daysUntilExpiry >= 1) {
                    return true;
                }
                return false;
            }
        }
        if (renewalWindow?.window === 'BLOCKED' || renewalWindow?.window === 'NO_LICENSE') {
            return false;
        }
        if (renewalWindow) {
            return renewalWindow.canApply === true;
        }
        return true;
    };

   
    

    const columns = useMemo(
        () => [
            { field: 'id', headerName: 'Sl. No.', resizable: false, width: 80 },
            { field: 'applicationType', headerName: 'Application Type Name', resizable: false, width: 150 },
            { field: 'created', headerName: 'Submitted', resizable: false, width: 150 },
            { field: 'updated', headerName: 'Updated', resizable: false, width: 150 },
            {
                field: 'status',
                headerName: 'Status',
                resizable: false,
                width: 100,
            },
            {
                field: 'action',
                headerName: 'Action',
                resizable: false,
                minWidth: 200,
                sortable: false,
                renderCell: (params) => {
                    
                    const actionButtons = [];
                    //console.log('Row Status:', params.row.status);
                    if ( params.row.status !== 'LICENSE_ISSUED' ) {
                        actionButtons.push (
                            <ActionButton
                                label="View"
                                color="success"
                                onClick={() => viewApplicationForm(params.row)}
                            />,
                            isPendingAuditAcceptance(params.row.status) ? (
                            <ActionButton
                                label="Download Audit Report"
                                color="info"
                                onClick={() => handleDownloadAuditReport()}
                            />
                            ) : (
                            <ActionButton
                                label="Download Application Form"
                                color="info"
                                onClick={() => handleDownload(params.row.intentAppId)}
                            />
                            ),
                            isPendingAuditAcceptance(params.row.status) && (
                            <ActionButton
                                label="Download Audit Acceptance Form"
                                color="success"
                                onClick={() => handleDownloadAuditAcceptanceForm()}
                            />
                            )
                            
                        );
                    } 
                    
                    if (isPendingAuditAcceptance(params.row.status)) {
                        const letterUploaded = acceptanceLetterStatus === 'UPLOADED';
                        actionButtons.push(
                            <ActionButton
                                key="acceptance-upload"
                                label={letterUploaded ? 'Replace Acceptance Letter' : 'Upload Acceptance Letter'}
                                color="info"
                                onClick={() => acceptanceFileInputRef.current?.click()}
                            />
                        );
                        if (letterUploaded) {
                            actionButtons.push(
                                <ActionButton
                                    key="acceptance-esign"
                                    label="eSign Acceptance Letter"
                                    color="secondary"
                                    onClick={() => startAcceptanceLetterEsign()}
                                />
                            );
                        }
                    }

                    const renewalOpen = isRenewalAvailable() && (
                        params.row.status === 'LICENSE_ISSUED' || renewalWindow?.window === 'EXTENDED'
                    );
                    if (renewalOpen) {
                        actionButtons.push (
                            <ActionButton
                                label="Renewal"
                                color="info"
                                onClick={() => handleEditApplicationForm()}
                            />
                        );
                    } 

                    if (params.row.status === 'Edit Upon Review') {
                        actionButtons.push (
                            <ActionButton
                                label="Edit"
                                color="info"
                                onClick={() => handleEditApplicationForm()}
                            />
                        );
                    } 

                    if (params.row.status === 'Submitted') {
                        actionButtons.push (
                            <ActionButton
                                label="Payment"
                                color="info"
                                onClick={() => handlePaymentApplicationForm(params.row.intentAppId)}
                            />
                        );
                    } 

                    if (params.row.status === 'Fee Payment') {
                        actionButtons.push (
                            <ActionButton
                                label="Payment Proof"
                                color="info"
                                onClick={() => handlePaymentProofForm(params.row.intentAppId)}
                            />
                        );
                    } 


                    // After CCA grants in-principle approval, the licensee submits
                    // Bank Guarantee, Agreement and CSR (SRS section 10).
                    const allowedActions = params.row.allowedActions || [];
                    if (params.row.status === "IN_PRINCIPLE_APPROVAL_GRANTED"
                        || allowedActions.includes("UPLOAD_LICENSE_DOCUMENTS")) {

                        actionButtons.push (
                            <ActionButton
                                label="Submission of Bank Guarantee, Agreement & CSR"
                                color="error"
                                onClick={() => uploadRequiredDocuments(params.row.intentAppId)}
                            />
                        );

                    }

                    if(params.row.status === "RECOMANDED_FOR_AUDIT"){

                        actionButtons.push (
                            <ActionButton
                                label="Select the Audit Agency"
                                color="error"
                                onClick={() => selectAuditAgency(params.row.intentAppId)}
                            />
                        );

                    }

                    if(params.row.status === "NC Issued By Auditor"){

                        actionButtons.push (
                            <ActionButton
                                label="NC Issued By Auditor"
                                color="error"
                                onClick={() => auditorControls(userName)}
                            />
                        );

                    }

                    if(params.row.status === "Review NC Report"){

                        actionButtons.push (
                            <ActionButton
                                label="Review NC Report"
                                color="error"
                                onClick={() => applicationAuditorControls(userName)}
                            />
                        );

                    }


                    return <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>{actionButtons}</Box>;

                },
            },
        ],
        [allApplicationFormList, licenseDetails, renewalWindow, clock, acceptanceLetterStatus]
    );
    

    return (
        <>
            <LoaderProgress open={isLetterBusy} />
            <input
                ref={acceptanceFileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={handleAcceptanceFileSelected}
            />
            <CustomTable columns={columns} rows={allApplicationFormList} hideColumnsForExport={['Action']} pageSizeOptions={[10, 25, 50, 100]} hidePagination={true} hideToolbar={true}/>
        </>
    );
};

export default ViewApplicationForm;
