import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { CategoryOutlined, ChecklistOutlined, EventAvailableOutlined, UpdateOutlined } from '@mui/icons-material';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import { renewalSubmittedAt } from '../../../global/util/applicationHistory';
import { getNextStepLabel, getStatusLabel } from '../../../global/util/applicationStatusFlow';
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
import RenewalGuide from './RenewalGuide';
import SingleUserTracker from '../../../applicant/pages/ApplicationForm/SingleUserTracker';
import StageTracker, { hasStages } from '../../../applicant/pages/ApplicationForm/StageTracker';
import { categoryForAppType } from '../../../applicant/pages/Dashboard/applicationJourney';
import { cardSx, LicenseDetail, LicenseSummaryCard, StatusChip } from '../licenseCards';

const WINDOW_SEVERITY = { NORMAL: 'info', LATE: 'warning', EXTENDED: 'warning', BLOCKED: 'error' };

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
    const [listState, setListState] = useState('loading');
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
                setListState('loaded');
            })
            .catch((err) => {
                setListState('failed');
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


    const handleDownload = async (intentAppId) => {
        const services = { 1: ApplicationForm, 2: FirmApplicationForm, 3: FirmApplicationForm, 4: GovernmentAgencyForm };
        try {
            const response = await services[applicationType.appTypeMasterId].generatePdf(intentAppId);
            saveDownloadedFile(response.data, response.headers?.['content-type'], 'ApplicationForm.pdf');
        } catch (error) {
            console.error('Error downloading application form:', error);
            showAlert({
                messageTitle: 'Download Error',
                messageContent: 'Failed to download the application form.',
                confirmText: 'Ok',
            });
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

   
    

    const viewTracker = (status) => {
        showAlert({
            messageTitle: 'Renewal Application Tracker',
            messageContent: <SingleUserTracker status={status} renewal />,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            closeText: 'Close',
        });
    };

    /** What can be done with the application now: documents to open, and the licensee's next steps. */
    const getActions = ({ status, intentAppId, allowedActions = [] }) => {
        const documents = [];
        const steps = [];
        const isIssued = status === 'LICENSE_ISSUED';
        const isPendingAcceptance = isPendingAuditAcceptance(status);

        if (!isIssued) {
            documents.push({ label: 'View Application', onClick: () => viewApplicationForm(application) });
            if (isPendingAcceptance) {
                documents.push(
                    { label: 'Download Audit Report', onClick: handleDownloadAuditReport },
                    { label: 'Download Audit Acceptance Form', onClick: handleDownloadAuditAcceptanceForm },
                );
            } else {
                documents.push({ label: 'Download Application Form', onClick: () => handleDownload(intentAppId) });
            }
            documents.push({ label: 'Application Tracker', onClick: () => viewTracker(status) });
        }

        if (isPendingAcceptance) {
            const letterUploaded = acceptanceLetterStatus === 'UPLOADED';
            steps.push({
                label: letterUploaded ? 'Replace Acceptance Letter' : 'Upload Acceptance Letter',
                onClick: () => acceptanceFileInputRef.current?.click(),
            });
            if (letterUploaded) {
                steps.push({ label: 'eSign Acceptance Letter', onClick: startAcceptanceLetterEsign });
            }
        }
        if (isRenewalAvailable() && (isIssued || renewalWindow?.window === 'EXTENDED')) {
            steps.push({ label: 'Apply for Renewal', onClick: handleEditApplicationForm });
        }
        if (status === 'Edit Upon Review') {
            steps.push({ label: 'Edit Application', onClick: handleEditApplicationForm });
        }
        if (status === 'Submitted') {
            steps.push({ label: 'Make Payment', onClick: () => handlePaymentApplicationForm(intentAppId) });
        }
        if (status === 'Fee Payment') {
            steps.push({ label: 'Upload Payment Proof', onClick: () => handlePaymentProofForm(intentAppId) });
        }
        // After CCA grants in-principle approval, the licensee submits
        // Bank Guarantee, Agreement and CSR (SRS section 10).
        if (status === 'IN_PRINCIPLE_APPROVAL_GRANTED' || allowedActions.includes('UPLOAD_LICENSE_DOCUMENTS')) {
            steps.push({ label: 'Submit Bank Guarantee, Agreement & CSR', onClick: () => uploadRequiredDocuments(intentAppId) });
        }
        if (status === 'RECOMANDED_FOR_AUDIT') {
            steps.push({ label: 'Select Audit Agency', onClick: () => selectAuditAgency(intentAppId) });
        }
        if (status === 'NC Issued By Auditor') {
            steps.push({ label: 'Respond to NC', onClick: () => auditorControls(userName) });
        }
        return { documents, steps };
    };

    const application = allApplicationFormList[0];
    const { documents, steps } = application ? getActions(application) : { documents: [], steps: [] };
    const canRenew = steps.some((step) => step.label === 'Apply for Renewal');
    const isIssued = application?.status === 'LICENSE_ISSUED';

    // The application's own date is that of the original license, so the renewal's comes from the history.
    const [submittedOn, setSubmittedOn] = useState('');
    const renewalStatus = isIssued ? undefined : application?.status;
    useEffect(() => {
        if (!renewalStatus) return undefined;
        let active = true;
        ApplicationForm.getAllApplicationTimelineList(userName)
            .then(({ data }) => active && setSubmittedOn(dateFormatter(renewalSubmittedAt(data))))
            .catch(() => active && setSubmittedOn(''));
        return () => { active = false; };
    }, [renewalStatus, userName]);

    let nextStep = getNextStepLabel(application?.status);
    if (isIssued) {
        nextStep = canRenew ? 'Apply for renewal of your license' : 'Renewal is not open';
    }

    // The renewal window also covers an expired license, which the active license details do not.
    const license = renewalWindow?.licenseId ? renewalWindow : licenseDetails;
    const licenseStatus = licenseDetails.status || (renewalWindow?.daysLeft < 0 ? 'Expired' : '');
    const showRenewalGuide = () => {
        showAlert({
            messageTitle: 'Renewal: Steps & Documents',
            messageContent: (
                <RenewalGuide
                    username={userName}
                    category={categoryForAppType(applicationType.appTypeMasterId)}
                    status={application?.status}
                    delayDocumentRequired={renewalWindow?.delayDocumentRequired}
                />
            ),
            confirmText: 'Close',
            enableHeaderCloseBtn: true,
            fullWidth: true,
            maxWidth: 'lg',
        });
    };

    const isReady = isAppTypeFound && listState !== 'loading';

    return (
        <>
            <LoaderProgress open={isLetterBusy || isLoading || !isReady} />
            <input
                ref={acceptanceFileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={handleAcceptanceFileSelected}
            />

            <Box sx={{ width: '100%', maxWidth: 1040, mx: 'auto', mt: 2, mb: 3, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
                <Button
                    type="button"
                    variant="contained"
                    startIcon={<ChecklistOutlined />}
                    onClick={showRenewalGuide}
                    sx={{ justifySelf: 'start', textTransform: 'none' }}
                >
                    Steps &amp; Documents
                </Button>

                {license?.licenseId && (
                    <LicenseSummaryCard
                        title="Current License"
                        status={licenseStatus}
                        serialNo={license.serialNo}
                        issueDate={license.issueDate}
                        expiryDate={license.expiryDate}
                    >
                        {renewalWindow?.message && WINDOW_SEVERITY[renewalWindow.window] && (
                            <Alert severity={WINDOW_SEVERITY[renewalWindow.window]} sx={{ mx: { xs: 2, sm: 3 }, mb: { xs: 2, sm: 3 } }}>
                                {renewalWindow.message}
                            </Alert>
                        )}
                    </LicenseSummaryCard>
                )}

                {isReady && application && (
                    <Box component="section" aria-labelledby="applicationTitle" sx={cardSx}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: { xs: 2, sm: 3 }, py: 2, borderBottom: 1, borderColor: 'tablecolor.border' }}>
                            <Typography component="h2" variant="h6" id="applicationTitle">
                                {isIssued ? 'License Application' : 'Renewal Application'}
                            </Typography>
                            <StatusChip status={application.status} label={getStatusLabel(application.status)} />
                        </Box>

                        {!isIssued && hasStages(application.status) && (
                            <Box sx={{ px: { xs: 2, sm: 3 }, py: 3, borderBottom: 1, borderColor: 'tablecolor.border' }}>
                                <StageTracker status={application.status} />
                            </Box>
                        )}

                        <Box component="dl" sx={{ m: 0, p: { xs: 2, sm: 3 }, display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
                            <LicenseDetail icon={CategoryOutlined} label="Application Type">{application.applicationType}</LicenseDetail>
                            <LicenseDetail icon={EventAvailableOutlined} label="Submitted On">{(isIssued ? application.created : submittedOn) || 'N/A'}</LicenseDetail>
                            <LicenseDetail icon={UpdateOutlined} label="Last Updated">{application.updated || 'N/A'}</LicenseDetail>
                        </Box>

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, px: { xs: 2, sm: 3 }, py: 2, backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}>
                            <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                                <Typography variant="body2">Next Step</Typography>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{nextStep}</Typography>
                            </Box>
                            {steps.length > 0 && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {steps.map(({ label, onClick }) => (
                                        <Button key={label} type="button" variant="contained" onClick={onClick} sx={{ textTransform: 'none' }}>{label}</Button>
                                    ))}
                                </Box>
                            )}
                        </Box>

                        {documents.length > 0 && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: { xs: 2, sm: 3 }, py: 2 }}>
                                {documents.map(({ label, onClick }) => (
                                    <Button
                                        key={label}
                                        type="button"
                                        variant="outlined"
                                        onClick={onClick}
                                        sx={{ textTransform: 'none', color: 'tracker.link', borderColor: 'tracker.link', '&:hover': { color: 'tracker.link', borderColor: 'tracker.link', backgroundColor: 'bodycolor.main' } }}
                                    >
                                        {label}
                                    </Button>
                                ))}
                            </Box>
                        )}
                    </Box>
                )}

                {isReady && !application && (
                    <Box sx={{ ...cardSx, p: 4, textAlign: 'center' }}>
                        <Typography role="status">
                            {listState === 'failed' ? 'Unable to load your application. Please try again later.' : 'No application found.'}
                        </Typography>
                    </Box>
                )}
            </Box>
        </>
    );
};

export default ViewApplicationForm;
