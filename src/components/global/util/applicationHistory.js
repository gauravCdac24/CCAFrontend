import { getStatusLabel, isLicenseIssuedStatus } from './applicationStatusFlow';

/** Status changes of an application as received from the server, newest first. */
export const newestFirst = (data) =>
    [...(Array.isArray(data) ? data : [])].sort((a, b) => new Date(b.created) - new Date(a.created));

/**
 * A renewal continues the application of the license before it, so its history starts after that license was issued.
 * `history` is newest first.
 */
export const sinceLastLicense = (history) => {
    const issuedAt = history.findIndex(({ applicationStatus }) => isLicenseIssuedStatus(applicationStatus));
    return issuedAt === -1 ? history : history.slice(0, issuedAt);
};

/** When the renewal was first submitted; later submissions are corrections. Undefined if that was not recorded. */
export const renewalSubmittedAt = (data) =>
    sinceLastLicense(newestFirst(data))
        .filter(({ applicationStatus }) => getStatusLabel(applicationStatus) === 'Application Submitted')
        .pop()?.created;
