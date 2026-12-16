import API from "../../../../api/ApplicationAPI";
import AnnualAuditService from "../../../../service/AnnualAuditService/AnnualAuditService";
import AnnexureService from "../../../../service/AnnexureA2Service/AnnexureService";
import AuditService from "../../../../service/AuditService/AuditService";
import EsignService from "../../../../service/EsignService/EsignService";
import LicenseIssuanceService from "../../../../service/LicenseIssuanceService/LicenseIssuanceService";
import ApplicationForm from "../../../../service/NewLicenseService/ApplicationForm";
import FirmApplicationForm from "../../../../service/NewLicenseService/FirmApplicationForm";
import GovernmentAgencyForm from "../../../../service/NewLicenseService/GovernmentAgencyForm";
import dateFormatter from "../../../global/util/DateFormatter";
import { decrypt, encrypt } from "../../../global/util/EncryptDecrypt";
import { getStatusLabel } from "../../../global/util/applicationStatusFlow";
import { withRequestHeaders } from "../../../global/util/requestHeaders";
import { loadApplicantAuditHistory } from "./auditTracking";
import { loadReviewRemarks, nameReviewers } from "./reviewRemarks";

const FORM_SERVICES = {
  1: ApplicationForm,
  2: FirmApplicationForm,
  3: FirmApplicationForm,
  4: GovernmentAgencyForm,
};

const APPLICATION_TYPES = {
  1: "Individual",
  2: "Company / firm",
  3: "Company / firm",
  4: "Government organization",
};

const REMARK_STAGES = {
  audit: "Audit",
  annexure: "Annexure A-2 verification",
  nc: "Non-conformities (NC)",
};

const LOCATION_FILES = [
  ["caAdministratorCount", "CA administrators"],
  ["sysAdministratorCount", "System administrators"],
  ["caOperatorsCount", "CA operators"],
  ["verificationOfficersCount", "Verification officers"],
  ["caManpowerCount", "CA manpower"],
];

const asArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);

const isMissing = (error) => error?.response?.status === 404;

const annexureFile = (path, id, pid) =>
  API.get(`/audit-service/${path}`, {
    params: { id: encrypt(id), ...(pid && { pid }) },
    responseType: "blob",
  });

/** Runs the loaders a few at a time and keeps their order. */
const runInOrder = async (tasks, limit = 5) => {
  const results = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const index = next;
      next += 1;
      results[index] = await tasks[index]();
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
};

/**
 * Collects {group, title, fileName, load, signed} entries. Every request is sent
 * with the headers that choose the audit, also when the files are loaded later.
 */
const createCollector = (headers, unavailable) => {
  const files = [];
  const scoped = (request) => withRequestHeaders(headers, request);

  // Nothing recorded (404) is normal for an application that has not got that far.
  const read = async (title, request) => {
    try {
      return (await scoped(request)).data;
    } catch (error) {
      if (!isMissing(error)) unavailable.push(title);
      return null;
    }
  };
  const add = (group, title, fileName, load, signed = false) => {
    if (fileName) {
      files.push({ group, title, fileName: String(fileName), load: () => scoped(load), signed });
    }
  };
  const addSigned = (group, title, fileName, documentId) =>
    add(group, title, documentId && fileName, () =>
      EsignService.viewDigitallySignedDocument(documentId), true);

  return { files, read, add, addSigned };
};

/** The filled-in Annexure A-2 files. */
const collectAnnexureFiles = async (userName, { read, add }) => {
  const [crypto, locations, services, asp] = await Promise.all(
    ["8", "10", "11", "12"].map((apiNum) =>
      read(`Annexure A-2 section ${apiNum} files`, () =>
        AnnexureService.getAuditorVerification({ userName, apiNum })
      )
    )
  );
  const annexureGroup = "Annexure A-2";
  asArray(crypto?.cryptoTokenDetails).forEach((item) =>
    add(annexureGroup, `Crypto token security audit - ${item.brandName || "Token"}`, item.secAuditDetails, () =>
      AnnexureService.downloadCryptoTokenDocument(item.cryptoTokDetailsId)));
  asArray(locations?.locationDetails).forEach((item) =>
    LOCATION_FILES.forEach(([field, label], index) =>
      add(annexureGroup, `${label} - ${item.location || item.description || "Site"}`, item[field], () =>
        annexureFile("download-ca-location-document", item.locationDetailsId, String(index + 1)))));
  asArray(services?.caServicesDetails).forEach((item) =>
    add(annexureGroup, `CA service - ${item.description || "Service"}`, item.aspOrgCountFile, () =>
      annexureFile("download-ca-service-document", item.caServicesDetailsId)));
  add(annexureGroup, "ASP list", asp?.aspCount, () =>
    annexureFile("download-asp-details-document", asp.aspDetailsId, "1"));
  add(annexureGroup, "ASPs with audit overdue", asp?.aspsAuditOverdueCount, () =>
    annexureFile("download-asp-details-document", asp.aspDetailsId, "2"));
};

/** Files held by the audit, eSign and license services. */
const listOtherFiles = async ({ userName, application, license }, collector) => {
  const { files, read, add, addSigned } = collector;

  const criteria = await read("Audit observations", () => AuditService.getByApplicantUserNames(userName));

  addSigned("Application form", "eSigned application form", "eSigned-application-form.pdf", application.signedFormId);

  // Without an audit record the audit endpoints below fail, so they are only asked when there is one.
  if (criteria) {
    const [form, nc, shortReports, reviewReports, actions, signed, acceptance] = await Promise.all([
      read("Auditor details", () => AuditService.getAuditorApplicationbyApplicatantUserName(userName)),
      read("NC report", () => AuditService.auditNCReport(userName)),
      read("NC shortcoming reports", () => AuditService.getByAllShortCommingReportApplicantUserName(userName)),
      read("Audit review reports", () => AuditService.getByAllAuditorRemarksByApplicantUserName(userName)),
      read("Applicant action taken reports", () => AuditService.getByApplicantActionTaken(userName)),
      read("eSigned audit report", () => AuditService.getEsignedDocumentId(userName)),
      read("Acceptance letter", () => AuditService.getAcceptanceLetterStatus(userName)),
    ]);

    const audit = "Audit";
    addSigned(audit, "eSigned audit report", "eSigned-audit-report.pdf", signed?.signedDocId);
    if (signed?.acceptanceSignedDocId) {
      addSigned(audit, "eSigned acceptance letter", "eSigned-acceptance-letter.pdf", signed.acceptanceSignedDocId);
    } else {
      add(audit, "Acceptance letter", acceptance?.acceptanceLetterFile, () =>
        AuditService.downloadUploadedAcceptanceLetter(userName), true);
    }

    add(audit, "Auditor undertaking", form?.undertakingFileName, () =>
      AuditService.viewFiles(form.undertakingFileName));
    asArray(form?.auditorDesscription).forEach((auditor) =>
      add(audit, `Auditor certificate - ${auditor.auditorName || "Auditor"}`, auditor.certificateName, () =>
        AuditService.viewFile(auditor.auditorDescriptionId)));
    asArray(criteria).forEach((item) =>
      add(audit, `Audit observation document - ${String(item.auditControlId || "").split("-")[0] || "General"}`,
        item.document, () => AuditService.viewDocumentName(item.document)));
    asArray(nc).forEach((item) =>
      add(audit, "NC report", item.ncs, () => AuditService.viewAuditNCReport(item.ncs)));
    asArray(actions).forEach((item) =>
      add(audit, "Applicant action taken report", item.actionReport, () =>
        AuditService.viewApplicantActionTaken(item.actionReport)));
    asArray(shortReports).forEach((item) =>
      add(audit, "NC shortcoming report", item.shortcomingReport, () =>
        AuditService.downloadShortCommingDocument(item.shortcomingReport)));
    asArray(reviewReports).forEach((item) =>
      add(audit, "Audit review report", item.auditorReviewReport, () =>
        AuditService.viewAuditReport(item.auditorReviewReport)));

    await collectAnnexureFiles(userName, collector);
  }

  add("License", "License certificate", license?.licenseId && "License-certificate.pdf", () =>
    LicenseIssuanceService.viewLicenseDocument(license.licenseId));

  return files;
};

/** Id of the annual audit a row belongs to, whichever way it is linked. */
const scheduleIdOf = (row) =>
  (row?.licenseeAuditId || row?.auditReportCriteriaEntity?.licenseeAuditId || row?.auditNCId?.licenseeAuditId)
    ?.auditScheduleId?.auditScheduleId;

const belongsTo = (auditScheduleId) => (row) => String(scheduleIdOf(row)) === String(auditScheduleId);

const listAnnualAuditFiles = async (userName, auditScheduleId, collector) => {
  const { files, read, add, addSigned } = collector;
  const belongs = belongsTo(auditScheduleId);
  const audit = "Annual audit";

  const [form, criteria, nc, actions, letter] = await Promise.all([
    read("Auditor details", () => AnnualAuditService.getAuditorApplicationbyApplicatantUserName(userName)),
    read("Audit observations", () => AnnualAuditService.getByApplicantUserNames(userName)),
    read("NC report", () => AnnualAuditService.auditNCReport(userName)),
    read("Applicant action taken reports", () => AnnualAuditService.getApplicantActionTaken(userName)),
    read("Acceptance letter", () => AnnualAuditService.getAcceptanceLetterStatus(userName)),
  ]);

  // Audits signed before acceptance letters existed have the report itself signed.
  addSigned(audit, "eSigned annual audit report", "eSigned-annual-audit-report.pdf", letter?.signedReportDocId);
  add(audit, "Annual audit report", "Annual-audit-report.pdf", () =>
    AnnualAuditService.downloadAuditorReport(userName, true));
  if (letter?.signedDocId) {
    addSigned(audit, "eSigned acceptance letter", "eSigned-acceptance-letter.pdf", letter.signedDocId);
  } else if (letter?.uploaded) {
    add(audit, "Acceptance letter", "Acceptance-letter.pdf", () =>
      AnnualAuditService.downloadUploadedAcceptanceLetter(userName), true);
  }
  add(audit, "Auditor undertaking", form?.undertakingFileName, () =>
    AnnualAuditService.viewFiles(form.undertakingFileName));
  asArray(form?.auditorDesscription).forEach((auditor) =>
    add(audit, `Auditor certificate - ${auditor.auditorName || "Auditor"}`, auditor.certificateName, () =>
      AnnualAuditService.viewFile(auditor.auditorDescriptionId)));
  asArray(criteria).filter(belongs).forEach((item) =>
    add(audit, `Audit observation document - ${String(item.auditControlId || "").split("-")[0] || "General"}`,
      item.document, () => AnnualAuditService.viewDocumentName(item.document)));
  asArray(nc).forEach((item) =>
    add(audit, "NC report", item.ncs, () => AnnualAuditService.viewAuditNCReport(item.ncs)));
  asArray(actions).filter(belongs).forEach((item) => {
    if (String(item.status).toLowerCase() === "active") {
      add(audit, "Applicant action taken report", item.actionReport, () =>
        AnnualAuditService.viewApplicantActionTaken(item.actionReport));
    }
    add(audit, "NC closure document", item.auditorClosureDocument, () =>
      AnnualAuditService.viewAuditorClosureDocument(item.auditorClosureDocument));
  });

  const annexureForm = await read("Annexure A-2", () => AuditService.downloadAnnexureA2(userName));
  add("Annexure A-2", "Annexure A-2", annexureForm?.size && "Annexure-A2.pdf", async () => ({ data: annexureForm }));
  await collectAnnexureFiles(userName, collector);

  return files;
};

const toAuditRemarks = (audit) =>
  Object.entries(REMARK_STAGES).flatMap(([category, stage]) =>
    audit.events
      .filter((event) => event.category === category && event.id !== "annexure-progress")
      .map((event) => ({
        stage,
        title: event.title,
        by: event.actor || "",
        date: dateFormatter(event.rawTime),
        details: [...(event.meta || []), ...(event.details || [])].map(({ label, text }) => ({
          label,
          text: String(text),
        })),
      }))
  );

const loadRemarks = async ({ userName, application, headers }, unavailable) => {
  const [scrutiny, audit] = await Promise.all([
    application.applicationCount > 1
      ? nameReviewers(application.reviews).then((reviews) => ({ failed: false, reviews }))
      : loadReviewRemarks(userName),
    loadApplicantAuditHistory({ applicantUserName: userName }, { headers }),
  ]);
  if (scrutiny.failed) unavailable.push("Scrutiny remarks");

  const scrutinyRemarks = scrutiny.reviews
    .map((review) => ({
      stage: "Scrutiny",
      title: "Application review",
      by: review.reviewerName || "",
      date: dateFormatter(review.created || review.reviewDate),
      details: [
        { label: "Remarks", text: review.remarks },
        { label: "CCA remarks", text: review.ccaRemarks },
      ].filter((item) => item.text),
    }))
    .filter((remark) => remark.details.length > 0);

  return [...scrutinyRemarks, ...toAuditRemarks(audit)];
};

/** Loads the planned files, builds the PDF and saves it. Returns the titles that could not be read. */
const savePackage = async ({ target, cover, remarks, planned, unavailable, downloadName }) => {
  const loaded = await runInOrder(
    planned
      .filter(
        (file, index) =>
          planned.findIndex((item) => item.group === file.group && item.fileName === file.fileName) === index
      )
      .map((file) => async () => {
        try {
          const result = await file.load();
          const blob = result instanceof Blob ? result : result.data;
          if (!blob?.size) throw new Error("Empty file");
          return { ...file, blob };
        } catch (error) {
          console.error(`Unable to read ${file.title}:`, error);
          unavailable.push(file.title);
          return null;
        }
      })
  );
  const files = loaded.filter(Boolean);

  const details = {
    cover,
    remarks,
    files: files.map(({ group, title, fileName, form = false, signed = false }) => ({
      group,
      title,
      fileName,
      form,
      signed,
    })),
    unavailable: [...new Set(unavailable)],
  };
  const { data: pdf } = await ApplicationForm.buildApplicationPackage(
    target,
    details,
    files.map((file) => file.blob)
  );
  saveBlob(pdf, downloadName);
  return details.unavailable;
};

const saveBlob = (blob, fileName) => {
  const link = document.createElement("a");
  link.href = window.URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(link.href), 60000);
};

/**
 * What can be downloaded for a CA. A renewal is one more application of the same
 * user, so the licenses tell them apart: the first one belongs to the original
 * application and each later one completed a renewal.
 */
export const loadLicenseeDownloads = async (userName, withAudits) => {
  const [licenseResult, scheduleResult] = await Promise.allSettled([
    LicenseIssuanceService.getAllLicenseDetailsByUserName(userName),
    withAudits ? AnnualAuditService.getAnnualAuditScheduleList(userName) : { data: [] },
  ]);
  const hasRows = (result) => Array.isArray(result.value?.data);
  const rowsOf = (result) => (hasRows(result) ? result.value.data : []);

  const licenses = [...rowsOf(licenseResult)]
    .sort((a, b) => a.licenseId - b.licenseId)
    .map((license) => ({
      ...license,
      intentAppId: Number(decrypt(license.intentAppId) || license.intentAppId) || null,
    }));
  // A certificate issued again for the same application replaces the earlier one.
  const byApplication = [...new Map(
    licenses.filter((license) => license.intentAppId).map((license) => [license.intentAppId, license])
  ).values()];

  const { data: application } = await ApplicationForm.getApplicationPackage(
    userName,
    byApplication[0]?.intentAppId
  );
  return {
    failed: !hasRows(licenseResult) || !hasRows(scheduleResult),
    application,
    // Without the licenses a renewal could be taken for the original application.
    original: hasRows(licenseResult)
      ? { intentAppId: application.intentAppId, license: byApplication[0] || null }
      : null,
    license: [...licenses].reverse().find((item) => String(item.status).toLowerCase() === "active") || null,
    renewals: byApplication.slice(1).map((license) => ({ intentAppId: license.intentAppId, license })),
    annualAudits: rowsOf(scheduleResult).filter((schedule) => schedule.scheduleState === "COMPLETED"),
  };
};

/** Downloads only the license certificate. */
export const downloadLicense = async (userName, license) => {
  const { data } = await LicenseIssuanceService.viewLicenseDocument(license.licenseId);
  saveBlob(data, `License-${userName}.pdf`);
  return [];
};

/**
 * Downloads an application, or a renewal, as one PDF: the form, every submitted
 * document, the signed audit report, the acceptance letter, the license and all
 * remarks. Returns the titles of anything that could not be read.
 */
export const downloadApplicationPackage = async (userName, { intentAppId, license }, renewal = false) => {
  const unavailable = [];
  const { data: application } = await ApplicationForm.getApplicationPackage(userName, intentAppId);

  const headers = {};
  if (application.applicationCount > 1) headers["X-Audit-Intent-App-Id"] = encrypt(String(intentAppId));
  if (renewal) headers["X-Renewal-Intent-App-Id"] = encrypt(String(intentAppId));

  const [otherFiles, remarks] = await Promise.all([
    listOtherFiles({ userName, application, license }, createCollector(headers, unavailable)),
    loadRemarks({ userName, application, headers }, unavailable),
  ]);

  return savePackage({
    target: { userName, intentAppId, kind: renewal ? "RENEWAL" : "APPLICATION" },
    cover: [
      { label: "Applicant name", text: application.applicantName || "-" },
      { label: "User name", text: userName },
      { label: "Application type", text: APPLICATION_TYPES[application.appTypeMasterId] || "-" },
      { label: "Acknowledgement no.", text: application.acknowledgementNo || "-" },
      { label: "Status", text: getStatusLabel(application.applicationStatus) || "-" },
    ],
    remarks,
    planned: [
      {
        group: "Application form",
        title: "Application form",
        fileName: "Application-form.pdf",
        form: true,
        load: () => FORM_SERVICES[application.appTypeMasterId].generatePdf(intentAppId, true),
      },
      ...otherFiles,
    ],
    unavailable,
    downloadName: `${renewal ? "Renewal" : "Application"}-${userName}.pdf`,
  });
};

/** Downloads one completed annual audit as one PDF. Returns the titles that could not be read. */
export const downloadAnnualAuditPackage = async (userName, schedule, application) => {
  const unavailable = [];
  const { auditScheduleId } = schedule;
  const headers = { "X-Annual-Audit-Schedule-Id": encrypt(String(auditScheduleId)) };

  const [planned, audit] = await Promise.all([
    listAnnualAuditFiles(userName, auditScheduleId, createCollector(headers, unavailable)),
    loadApplicantAuditHistory(
      { applicantUserName: userName },
      { headers, auditService: AnnualAuditService, belongs: belongsTo(auditScheduleId) }
    ),
  ]);

  return savePackage({
    target: { userName, intentAppId: application.intentAppId, kind: "ANNUAL_AUDIT" },
    cover: [
      { label: "Applicant name", text: application.applicantName || "-" },
      { label: "User name", text: userName },
      { label: "Audit schedule date", text: schedule.scheduleStartDate || "-" },
      { label: "Status", text: "Completed" },
    ],
    remarks: toAuditRemarks(audit),
    planned,
    unavailable,
    downloadName: `Annual-Audit-${userName}-${auditScheduleId}.pdf`,
  });
};
