// MeitY style for the parts of signed-in pages not covered elsewhere:
// popups, cards, tabs, steppers, chips, alerts, accordions, links and pagination.
const MeityComponents = (theme) => {
    const dark = theme.palette.mode === 'dark';
    const key = dark ? theme.palette.tracker.link : theme.palette.primary.main;
    const border = theme.palette.tablecolor.border;
    const tint = dark ? 'rgba(255,255,255,0.08)' : '#f7e3e5';

    return {
        MuiPaper: {
            styleOverrides: {
                rounded: { borderRadius: '8px' },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: { borderRadius: '8px', border: `1px solid ${border}`, boxShadow: 'none' },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: { borderRadius: '8px', borderTop: `4px solid ${theme.palette.primary.main}`, boxShadow: '0 20px 50px rgba(21,2,2,0.25)' },
            },
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: { fontSize: '20px', fontWeight: 600, lineHeight: 1.3 },
            },
        },
        MuiDialogActions: {
            styleOverrides: {
                root: { padding: '12px 24px', borderTop: `1px solid ${border}`, gap: '8px' },
            },
        },
        MuiTabs: {
            styleOverrides: {
                indicator: { height: 4, backgroundColor: key },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: { fontSize: '16px', minHeight: 48 },
            },
        },
        MuiStepIcon: {
            styleOverrides: {
                root: {
                    '&.Mui-active': { color: key },
                    '&.Mui-completed': { color: dark ? '#7fc89a' : '#17603a' },
                },
            },
        },
        MuiStepConnector: {
            styleOverrides: {
                line: { borderColor: border, borderTopWidth: 3 },
                root: {
                    '&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line': { borderColor: key },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { borderRadius: '4px', fontWeight: 600 },
                colorSuccess: dark ? {} : { backgroundColor: '#dff0e5', color: '#17603a' },
                colorPrimary: dark ? {} : { backgroundColor: '#f7e3e5', color: '#5c0f1d' },
                outlinedPrimary: dark ? {} : { backgroundColor: 'transparent', borderColor: theme.palette.primary.main, color: theme.palette.primary.main },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: { borderRadius: '4px', borderLeft: '4px solid', fontSize: '15px' },
                standardSuccess: dark ? {} : { backgroundColor: '#dff0e5', color: '#17603a', borderLeftColor: '#17603a' },
                standardError: dark ? {} : { backgroundColor: '#fbeaea', color: '#8c1d18', borderLeftColor: '#b3261e' },
                standardWarning: dark ? {} : { backgroundColor: '#fdf3e1', color: '#6b4500', borderLeftColor: '#b26a00' },
                standardInfo: dark ? {} : { backgroundColor: '#f3f1f1', color: '#150202', borderLeftColor: '#574b4b' },
            },
        },
        MuiAccordion: {
            styleOverrides: {
                root: {
                    border: `1px solid ${border}`, boxShadow: 'none',
                    '&::before': { display: 'none' },
                    '&.Mui-expanded': { borderLeft: `4px solid ${key}` },
                },
            },
        },
        MuiAccordionSummary: {
            styleOverrides: {
                root: { fontWeight: 600, '&.Mui-expanded': { backgroundColor: tint } },
                expandIconWrapper: { color: key },
            },
        },
        MuiLink: {
            styleOverrides: {
                root: { textUnderlineOffset: '3px' },
            },
        },
        MuiPaginationItem: {
            styleOverrides: {
                root: {
                    borderRadius: '4px',
                    '&.Mui-selected': { backgroundColor: theme.palette.primary.main, color: '#FFFFFF', '&:hover': { backgroundColor: theme.palette.primary.dark } },
                },
            },
        },
        MuiSwitch: {
            styleOverrides: {
                switchBase: { '&.Mui-checked': { color: key }, '&.Mui-checked + .MuiSwitch-track': { backgroundColor: key } },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: { backgroundColor: tint },
                bar: { backgroundColor: key },
            },
        },
        MuiFab: {
            styleOverrides: {
                primary: { '&:hover': { backgroundColor: theme.palette.primary.dark } },
            },
        },
    };
};

export default MeityComponents;
