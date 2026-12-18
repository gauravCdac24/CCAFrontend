import API from '../../api/ApplicationAPI';
import {encrypt} from "../../components/global/util/EncryptDecrypt" ;

const AUDIT_SERVICE = "/annual-audit-service";

//Country APIs
    const ADD_AUDIT_AGENCY_SELECTION = "/audit-agency-selection";
	const UPDATE_APPLICATION_TYPE = "/update-application-type";
	const GET_ALL_AUDIT_SELECTION = "/get-all-audit-selection";
	const GET_ALL_DETAILS_BY_USERNAME = "/get-all-details-by-userId";
	const GET_ALL_ACTIVE_APPLICATION_TYPE = "/get-all-active-application-type";
	const GET_ALL_INACTIVE_APPLICATION_TYPE= "/get-all-inactive-application-type";
	const DELETE_APPLICATION_TYPE_BY_ID = "/delete-application-type-by-id";
	const CHANGE_APPLICATION_TYPE_STATUS = "/status-change";
	const GET_APPLICATION_TYPE_BY_ID = "/get-application-type-by-id";
   const SUBMIT_AUDIT_FORM="/submit";
   const APPLICANT_USERNAME="/getAuditForm"
const REJECTED_AUDIT_FORM="/rejectSubmit"
const APPROVED_AUDIT_FORM="/approveSubmit"
const AUDIT_NC_FORM="/auditor-nc-form"
const GET_ALL_DATA="/get-all-criteria"
const GET_ALL_APPLICANT_BY_USERNAME="/get-All-Audit-Report-Criteria-Details";
const VIEW_DOCUMENT_NAME="/document-name"
const CHANGE_STATUS_BY_APPLICANT_USERNAME="/remarks-applicant-UserName"
const VIEW_REMARKS_AUDITORS="/get-all-remarks";
const CHANGE_BY_APPLICANT_USERNAME="/applicant-remarks-by-applicant-UserName";
const CHANGE_STATUS_OF_APPLICATION="/change-the-status-by-applicant-UserName";
const GET_ALL_APPLICANT_ACTION_TAKEN="/get-All-Applicant-Action-Taken-details";
const VIEW_APPLICANT_ACTION_TAKEN_FILES="/applicant-action-taken-document-name";
const VIEW_AUDIT_NC_FILES="/applicant-document-name";
const CHANGE_STATUS="/auditor-remarks-by-applicant-UserName";
const GET_ALL_DATA_OF_NCS_REPORT="/get-all-data";
const GET_ALL_DATA_OF_SHORT_COMMING="/get-All-ShortComming";
const ADD_AUNNUAL_AUDIT="/licensee-audit";
const AUDIT_NC_REPORT="/get-All-AuditNC-details";

const CHANGE_STATUS_REJECTED="/review-by-committee"
const CHANGE_STATUS_APPROVED="/review-by-committees"
const GET_ALL_DATA_REVIEW_REMARKS="/get-All-ShortComming";
const CHANGE_APPLICANT_TO_REVIEWE="/reviewer-remarks-by-applicant";
const APPLICATION_REJECTED="/review-by-cca";
const CCA_SEND_BACK_TO_APPLICANT="/cca-send-back-to-applicant";
const GET_ANNUAL_AUDIT_START_DATE_BY_USERNAME="/get-annual-audit-started";
const GET_ANNUAL_AUDIT_SCHEDULES_FOR_AGENCY_SELECTION="/get-annual-audit-schedules-for-agency-selection";
const GET_ANNUAL_AUDIT_SCHEDULE_LIST="/get-annual-audit-schedule-list";
const GET_AUDIT_AGENCY_SELECTION_BY_SCHEDULE="/get-audit-agency-selection-by-schedule";
const GET_ANNUAL_AUDIT_WORKFLOW_ACTIONS="/get-annual-audit-workflow-actions";
const SAVE_AUDIT_CONTROL="/save-audit-control";
const GET_AUDIT_CONTROLS="/audit-controls";
const GET_APPLICANT_ACTION_TAKEN_ANY_STATUS="/get-All-Applicant-Action-Taken-any-status";
const VIEW_AUDITOR_CLOSURE_DOCUMENT="/auditor-closure-document-name";
const AUDITOR_REJECT_NC="/auditor-reject-nc";
const AUDITOR_APPROVE_NC="/auditor-accept-nc";

   const VIEW_FILE="/downloadFile";
   const VIEW_FILES="/downloadFiles";
   const DOWNLOAD_AUDITOR_REPORT="/download-auditor-report";

	const sconfig={
		headers: {
			'Content-Type': 'application/octet-stream',
		},
	}
const addNewAuditAgencySlection = (obj)=>{
	return API.post(AUDIT_SERVICE+ADD_AUDIT_AGENCY_SELECTION, obj);
}

const submitAuditForm=(obj)=>{
	return API.post(AUDIT_SERVICE+SUBMIT_AUDIT_FORM, obj,{
		headers: {
            'Content-Type': 'multipart/form-data', 
        },
	});
}

const approvedAuditForm=(obj)=>{
	return API.post(AUDIT_SERVICE+APPROVED_AUDIT_FORM, obj,{
		headers: {
            'Content-Type': 'multipart/form-data', 
        },
	});
}

const rejectedAuditForm=(obj)=>{
	return API.post(AUDIT_SERVICE+REJECTED_AUDIT_FORM, obj,{
		headers: {
            'Content-Type': 'multipart/form-data', 
        },
	});
}


const AuditNCForm=(obj)=>{
	return API.post(AUDIT_SERVICE+AUDIT_NC_FORM, obj,{
		headers: {
            'Content-Type': 'multipart/form-data', 
        },
	});
}

const updateApplicationType = (obj)=>{

	const obj1 = obj;

	obj.appTypeMasterId = encrypt(obj.appTypeMasterId);
   

	return API.post(AUDIT_SERVICE+UPDATE_APPLICATION_TYPE, obj);
}

const getAllAuditSelectionList = () =>{
    return API.get(AUDIT_SERVICE+GET_ALL_AUDIT_SELECTION);
}

const getAllAuditSelectionByUsername = (username) => {
	return API.get(AUDIT_SERVICE + GET_ALL_DETAILS_BY_USERNAME,{
		params:{
			userId:encrypt(username)
		}
	});
}

const getAuditorApplicationbyApplicatantUserName = (userName) =>{
	return API.get(AUDIT_SERVICE+APPLICANT_USERNAME,{
		params:{
			userName:(userName)
		}
	})
}

const getApplicationTypeById = (id) =>{

	return API.get(AUDIT_SERVICE+GET_APPLICATION_TYPE_BY_ID,{
		params:{
			id:encrypt(id)
		}
	})
}

const deleteApplicationType = (id) =>{
	return API.get(AUDIT_SERVICE+DELETE_APPLICATION_TYPE_BY_ID,{
		params:{
			id:encrypt(id)
		}
	})
}
const viewFile = (id) =>{
	return API.get(AUDIT_SERVICE+VIEW_FILE,{
		params:{
			id:encrypt(id)
		},
		responseType: 'blob', 
		...sconfig
	})
}

const viewFiles = (id) => {
	return API.get(AUDIT_SERVICE + VIEW_FILES, {
		params: {
			id: encrypt(id),
		},
		responseType: 'blob',
		...sconfig,
	});
}

const viewDocumentName = (documentName) =>{
	return API.get(AUDIT_SERVICE+VIEW_DOCUMENT_NAME,{
		params:{
			documentName:encrypt(documentName)
		},
		responseType: 'blob', 
		...sconfig
	})
}

const getAllDatas = () =>{

	return API.get(AUDIT_SERVICE+GET_ALL_DATA
		
	)
}

const getByApplicantUserNames = (userName) => {
	return API.get(AUDIT_SERVICE + GET_ALL_APPLICANT_BY_USERNAME, {
		params: {
			applicantUserName: userName,
		},
	});
}

const changeTheStatusByApplicantUserName = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_STATUS_BY_APPLICANT_USERNAME,obj)
}

const viewRemarks = (applicantUserName) =>{
	return API.get(AUDIT_SERVICE+VIEW_REMARKS_AUDITORS,{
		params:{
			applicantUserName:applicantUserName
		},
	})
}

const changeByApplicantUserName = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_BY_APPLICANT_USERNAME, obj, {
		timeout: 120000,
		headers: { 'Content-Type': 'multipart/form-data' },
	})
}

const changeTheStatusOfApplication = (obj) => {
	return API.post(AUDIT_SERVICE + CHANGE_STATUS_OF_APPLICATION, obj);
}

const getByApplicantActionTaken = (userName) => {
	return API.get(AUDIT_SERVICE + GET_ALL_APPLICANT_ACTION_TAKEN, {
		params: {
			applicantUserName: userName,
		},
	});
}

const viewApplicantActionTaken = (id) => {
	return API.get(AUDIT_SERVICE + VIEW_APPLICANT_ACTION_TAKEN_FILES, {
		params: {
			documentName: encrypt(id),
		},
		responseType: 'blob',
		...sconfig,
	});
}

const auditNCReport = (userName) =>{
	return API.get(AUDIT_SERVICE+AUDIT_NC_REPORT,{
		params:{
			applicantUserName:(userName)
		}
	})
}

const viewAuditNCReport= (id) =>{
	return API.get(AUDIT_SERVICE+VIEW_AUDIT_NC_FILES,{
		params:{
			documentName:encrypt(id)
		},
		responseType: 'blob', 
		...sconfig
	})
}
const changeTheStatus = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_STATUS,obj)
}

const getAllData = () =>{

	return API.get(AUDIT_SERVICE+GET_ALL_DATA_OF_NCS_REPORT
		
	)
}
const getAllShortComming= (userName) =>{

	return API.get(AUDIT_SERVICE+GET_ALL_DATA_OF_SHORT_COMMING,{
		params:{
			applicantUserName:(userName)
		}
	})
}

const changeTheStatusRejected = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_STATUS_REJECTED,obj)
}

const changeTheStatusApprove = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_STATUS_APPROVED,obj)
}

const viewReviewerRemarks= (userName) =>{

	return API.get(AUDIT_SERVICE+GET_ALL_DATA_REVIEW_REMARKS,{
		params:{
			applicantUserName:(userName)
		}
	})
}


const changestatusToReviewer = (obj) =>{
	return API.post(AUDIT_SERVICE+CHANGE_APPLICANT_TO_REVIEWE,obj)
}

const applicationRejected = (obj) =>{
	return API.post(AUDIT_SERVICE+APPLICATION_REJECTED,obj)
}

const ccaSendBackToApplicant = (obj) =>{
	return API.post(AUDIT_SERVICE+CCA_SEND_BACK_TO_APPLICANT,obj)
}

const submitLicenseeAuditForm = (obj) =>{
	return API.post(AUDIT_SERVICE+ADD_AUNNUAL_AUDIT,obj)
}
const getAcceptanceLetterStatus = (userName, auditScheduleId) => {
	return API.get(AUDIT_SERVICE + "/acceptance-letter-status", { params: { userName, auditScheduleId } });
};

const uploadAcceptanceLetter = (userName, file, auditScheduleId) => {
	const formData = new FormData();
	formData.append("userName", userName);
	if (auditScheduleId) {
		formData.append("auditScheduleId", auditScheduleId);
	}
	formData.append("file", file);
	return API.post(AUDIT_SERVICE + "/upload-acceptance-letter", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

const downloadUploadedAcceptanceLetter = (userName, auditScheduleId) => {
	return API.get(AUDIT_SERVICE + "/download-uploaded-acceptance-letter", {
		params: { userName, auditScheduleId },
		responseType: "blob",
		...sconfig,
	});
};

/** CCA's final approval of an annual audit the Review Committee approved; completes the audit. */
const ccaFinalApproval = (formData) => API.post(AUDIT_SERVICE + "/cca-final-approval", formData);

/** The audit report as eSigned by the auditors; audits signed before that step get the generated report. */
const getAuditReportBlob = async (userName) => {
	const statusRes = await getAcceptanceLetterStatus(userName);
	const signedDocId = statusRes?.data?.auditorSignedReportDocId;
	if (signedDocId) {
		const EsignService = (await import("../EsignService/EsignService")).default;
		const signedBlob = await EsignService.viewDigitallySignedDocument(signedDocId);
		return new Blob([signedBlob], { type: "application/pdf" });
	}
	return (await downloadAuditorReport(userName)).data;
};

/** The licensee's eSigned acceptance letter, for the Review Committee. */
const getAcceptanceLetterBlob = async (userName) => {
	const statusRes = await getAcceptanceLetterStatus(userName);
	const signedDocId = statusRes?.data?.signedDocId;
	if (!signedDocId) {
		throw new Error("No eSigned acceptance letter found.");
	}
	const EsignService = (await import("../EsignService/EsignService")).default;
	const signedBlob = await EsignService.viewDigitallySignedDocument(signedDocId);
	return new Blob([signedBlob], { type: "application/pdf" });
};

const downloadAuditorReport = (applicantUserName, thisScheduleOnly = false) =>{
	return API.get(AUDIT_SERVICE+DOWNLOAD_AUDITOR_REPORT,{
		params: { applicantUserName, thisScheduleOnly },
		responseType: 'blob', 
		...sconfig
	})
}


/** The annual audit report with the uploaded cover report and annexures merged in. */
const downloadAnnualAuditReport = (formData) =>
	API.post(AUDIT_SERVICE + "/download-annual-audit-report", formData, { responseType: 'blob', ...sconfig });

/** Each auditor of the current annual audit and whether they have eSigned the audit report. */
const getAnnualAuditorEsignStatus = (userName) =>
	API.get(AUDIT_SERVICE + "/annual-auditor-esign-status", { params: { userName } });

const prepareAnnualAuditorEsign = (userName, appAuditorId) => {
	const formData = new FormData();
	formData.append("userName", userName);
	formData.append("appAuditorId", appAuditorId);
	return API.post(AUDIT_SERVICE + "/prepare-annual-auditor-esign", formData);
};

/** Sends rejected NCs back to the licensee for fresh action. */
const forwardNcToLicensee = (applicantUserName) => {
	const formData = new FormData();
	formData.append("applicantUserName", applicantUserName);
	return API.post(AUDIT_SERVICE + "/annual-forward-to-licensee", formData);
};

const getAnnualAuditStartDateByUsername= (userName) =>{

	return API.get(AUDIT_SERVICE+GET_ANNUAL_AUDIT_START_DATE_BY_USERNAME,{
		params:{
			id:encrypt(userName)
		}
	})
}

const getAnnualAuditScheduleList = (id, role = 'LICENSEE') => {
	return API.get(AUDIT_SERVICE + GET_ANNUAL_AUDIT_SCHEDULE_LIST, {
		params: {
			id: encrypt(id),
			role,
		},
	});
}

const getAnnualAuditSchedulesForAgencySelection = (userName) => {
	return API.get(AUDIT_SERVICE + GET_ANNUAL_AUDIT_SCHEDULES_FOR_AGENCY_SELECTION, {
		params: {
			id: encrypt(userName),
		},
	});
}

const getAuditAgencySelectionBySchedule = (auditScheduleId) => {
	return API.get(AUDIT_SERVICE + GET_AUDIT_AGENCY_SELECTION_BY_SCHEDULE, {
		params: {
			auditScheduleId: encrypt(String(auditScheduleId)),
		},
	});
}

const getReportCriteriaByApplicant = (userName) => {
	return API.get(AUDIT_SERVICE + GET_ALL_APPLICANT_BY_USERNAME, {
		params: {
			applicantUserName: userName,
		},
	});
}

const getApplicantActionTaken = (userName) => {
	return API.get(AUDIT_SERVICE + GET_APPLICANT_ACTION_TAKEN_ANY_STATUS, {
		params: {
			applicantUserName: userName,
		},
	});
}

const viewAuditorClosureDocument = (documentName) => {
	return API.get(AUDIT_SERVICE + VIEW_AUDITOR_CLOSURE_DOCUMENT, {
		params: {
			documentName: encrypt(documentName),
		},
		responseType: 'blob',
		...sconfig,
	});
}

const approveApplicantNc = (obj) => {
	return API.post(AUDIT_SERVICE + AUDITOR_APPROVE_NC, obj, {
		headers: { 'Content-Type': 'multipart/form-data' },
	});
}

const rejectApplicantNc = (obj) => {
	return API.post(AUDIT_SERVICE + AUDITOR_REJECT_NC, obj, {
		headers: { 'Content-Type': 'multipart/form-data' },
	});
}

const getAnnualAuditWorkflowActions = (userName, role = 'LICENSEE') => {
	return API.get(AUDIT_SERVICE + GET_ANNUAL_AUDIT_WORKFLOW_ACTIONS, {
		params: {
			id: encrypt(userName),
			role,
		},
	});
}

const addNewAuditControl = (obj) => {
	return API.post(AUDIT_SERVICE + SAVE_AUDIT_CONTROL, obj);
}

const getAuditControls = (userName, auditScheduleId) => {
	return API.get(AUDIT_SERVICE + GET_AUDIT_CONTROLS, {
		params: {
			userName,
			...(auditScheduleId ? { auditScheduleId } : {}),
		},
	});
}


export default{
    addNewAuditAgencySlection,
	getAllAuditSelectionList,
	getAllAuditSelectionByUsername,
	getAuditorApplicationbyApplicatantUserName,
				updateApplicationType,
				deleteApplicationType,
				getApplicationTypeById,
				submitAuditForm,
				viewFile,
				viewFiles,
				approvedAuditForm,
				rejectedAuditForm,
				AuditNCForm,
				getAllDatas,
				getByApplicantUserNames,
				viewDocumentName,
				changeTheStatusByApplicantUserName,
				viewRemarks,
				changeByApplicantUserName,
				changeTheStatusOfApplication,
				getByApplicantActionTaken,
				viewApplicantActionTaken,
				auditNCReport,
				viewAuditNCReport,
				changeTheStatus,
				getAllData,
				getAllShortComming,
				changeTheStatusRejected,
				changeTheStatusApprove,
				viewReviewerRemarks,
				changestatusToReviewer,
				applicationRejected,
				ccaSendBackToApplicant,
				submitLicenseeAuditForm,
				downloadAuditorReport,
				getAuditReportBlob,
				ccaFinalApproval,
				getAnnualAuditorEsignStatus,
				downloadAnnualAuditReport,
				prepareAnnualAuditorEsign,
				forwardNcToLicensee,
				getAcceptanceLetterStatus,
				uploadAcceptanceLetter,
				downloadUploadedAcceptanceLetter,
				getAcceptanceLetterBlob,
				getAnnualAuditStartDateByUsername,
				getAnnualAuditSchedulesForAgencySelection,
				getAnnualAuditScheduleList,
				getAuditAgencySelectionBySchedule,
				getAnnualAuditWorkflowActions,
				addNewAuditControl,
				getAuditControls,
				getReportCriteriaByApplicant,
				getApplicantActionTaken,
				viewAuditorClosureDocument,
				approveApplicantNc,
				rejectApplicantNc,
				
            };
