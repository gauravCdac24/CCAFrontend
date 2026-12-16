// Share of the table width for each column of the "List of CA Trusted Persons" form:
// S. No., Name, Designation, Location, Role, ID Card, Mobile, Identification, Employed Since,
// Training, Background verification, Actions. The two date columns need room for a full date.
const SHARES = [3.5, 9, 9, 8.5, 7.5, 7.5, 8, 9.5, 10.5, 8.5, 12, 6.5];
const LARGE = '@media (min-width: 1200px)';

/** `sx` for the trusted persons table: fits the page on large screens, scrolls on smaller ones. */
const trustedPersonsTable = {
    [LARGE]: {
        '&.MuiTable-root': { tableLayout: 'fixed', width: '100%', minWidth: 0 },
        '& .MuiTableCell-root.MuiTableCell-root': { minWidth: 0, width: 'auto', px: 0.5, overflowWrap: 'break-word', lineHeight: 1.35 },
        ...Object.fromEntries(SHARES.map((share, index) => [
            `& thead .MuiTableCell-root.MuiTableCell-root:nth-of-type(${index + 1})`, { width: `${share}%` },
        ])),
        '& .MuiTableCell-body .MuiTextField-root.MuiTextField-root': { minWidth: 0 },
        '& .MuiInputBase-input': { px: 0.75, fontSize: '12px' },
        '& input::-webkit-calendar-picker-indicator': { ml: 0 },
        '& .MuiFormHelperText-root': { mx: 0 },
        '& .MuiIconButton-root': { p: 0.25 },
    },
};

export default trustedPersonsTable;
