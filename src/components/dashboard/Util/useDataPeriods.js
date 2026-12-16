import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import DashboardService from '../../../service/DashboardService/DashboardService';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Earliest real date in the list. Dates never filled in arrive as null or 1970, so they are skipped. */
const earliest = (dates) => dates
    .filter(Boolean)
    .map((date) => dayjs(date))
    .filter((date) => date.isValid() && date.year() > 1970)
    .reduce((first, date) => (!first || date.isBefore(first) ? date : first), null);

/** First month in which any certificates were issued, from rows holding a year, a month name and counts. */
const firstIssued = (rows, countField) => earliest(rows
    .filter((row) => Number(row[countField]) > 0 && MONTHS.includes(row.month))
    .map((row) => new Date(Number(row.year), MONTHS.indexOf(row.month), 1)));

// A list that fails to load only hides its own period.
const fetchRows = (request) => request
    .then(({ data }) => (Array.isArray(data) ? data : []))
    .catch(() => []);

const loadPortalPeriods = async () => {
    const [cas, esps, issued] = await Promise.all([
        fetchRows(DashboardService.getAllActiveCA()),
        fetchRows(DashboardService.getAllActiveESP()),
        fetchRows(DashboardService.getAllDSCeSignIssued()),
    ]);
    return {
        ca: earliest(cas.map((ca) => ca.issueDate)),
        esp: earliest(esps.map((esp) => esp.empanelmentDate || esp.licenseIssueDate)),
        dsc: firstIssued(issued, 'dscIssued'),
        esign: firstIssued(issued, 'eSignIssued'),
    };
};

const loadLicenseePeriods = async () => {
    const [asps, issued] = await Promise.all([
        fetchRows(DashboardService.getAllASP()),
        fetchRows(DashboardService.viewAllDSCeSignIssued()),
    ]);
    return {
        asp: earliest(asps.map((asp) => asp.onBoardingDate)),
        dsc: firstIssued(issued, 'totalDSCIssued'),
        esign: firstIssued(issued, 'totalEsignIssued'),
    };
};

const usePeriods = (load) => {
    const [periods, setPeriods] = useState({});
    useEffect(() => {
        let current = true;
        load().then((result) => current && setPeriods(result));
        return () => { current = false; };
    }, [load]);
    return periods;
};

/** Start dates of the data behind the Admin, CCA and CCA Officer cards. */
export const usePortalPeriods = () => usePeriods(loadPortalPeriods);

/** Start dates of the logged-in licensee's own data. */
export const useLicenseePeriods = () => usePeriods(loadLicenseePeriods);

/** This month as MM-YYYY. Also changes on a page that is left open into the next month. */
export const useCurrentMonth = () => {
    const [month, setMonth] = useState(() => dayjs().format('MM-YYYY'));
    useEffect(() => {
        const timer = setInterval(() => setMonth(dayjs().format('MM-YYYY')), 60 * 1000);
        return () => clearInterval(timer);
    }, []);
    return month;
};
