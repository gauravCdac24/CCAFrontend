import { Box, Paper, Typography } from '@mui/material';
import { AssignmentOutlined } from '@mui/icons-material';
import FormWrapper from './FormWrapper';
import ProgressStepper from './ProgressStepper';

const TITLE = ':is(.MuiTypography-h5, .MuiTypography-h6, .MuiTypography-h7)';
const TITLE_ROW = `.MuiGrid-container:not([class*="MuiGrid-spacing"]):has(> .MuiGrid-item > ${TITLE})`;
const SPACED_ROW = '.MuiGrid-spacing-xs-2:not(.MuiGrid-item)';
const UPLOAD_BOX = '& .MuiGrid-container:has(> .MuiGrid-item > label.MuiButton-root)';
const FOOTER = '& form > .MuiBox-root:has(> .MuiButton-root[type="submit"]), & .form-footer';

const stepperSx = {
    '& .MuiStepper-root, & .MuiStepper-root + .MuiBox-root': { pb: 0 },
    '& .MuiStepConnector-root': { top: 15, left: 'calc(-50% + 22px)', right: 'calc(50% + 22px)' },
    '& .MuiStepConnector-line': { borderColor: 'tablecolor.border', borderTopWidth: 3, borderRadius: 2 },
    '& :is(.Mui-active, .Mui-completed) > .MuiStepConnector-line': { borderColor: 'tracker.link' },
    '& .MuiStepIcon-root': { fontSize: 32 },
    '& .MuiStepIcon-root:is(.Mui-active, .Mui-completed)': { color: 'tracker.link' },
    '& .MuiStepIcon-root.Mui-active .MuiStepIcon-text': { fill: (theme) => theme.palette.formcolor.main },
    '& .MuiStepIcon-root.Mui-active': { borderRadius: '50%', boxShadow: (theme) => `0 0 0 4px ${theme.palette.tablecolor.border}` },
    '& .MuiStepLabel-label.Mui-active': { fontWeight: 700 },
    '& .MuiLinearProgress-root': { backgroundColor: 'tablecolor.border' },
    '& .MuiLinearProgress-bar': { backgroundColor: 'tracker.link' },
};

/* The steps build their fields with the same plain MUI parts, so they are styled here in one place. */
const stepContentSx = {
    [`& ${TITLE}`]: (theme) => ({
        ...theme.typography.body1,
        display: 'block',
        margin: '8px 0',
        paddingLeft: '10px',
        borderLeft: `4px solid ${theme.palette.tracker.link}`,
        fontWeight: 700,
        lineHeight: 1.4,
        textAlign: 'left',
    }),
    // A line above every section but the first
    [`& form > ${TITLE_ROW}:not(:first-of-type), & form > .MuiBox-root:has(${TITLE})`]: { mt: 3, pt: 1, borderTop: 1, borderColor: 'tablecolor.border' },
    [`& .MuiGrid-spacing-xs-2 > ${TITLE_ROW}:first-of-type`]: { pt: 2 },
    [`& ${TITLE_ROW} > .MuiGrid-item`]: { mt: 0, mb: 0 },
    // Rows of fields are separate grids; keep the same gap between them everywhere
    [`& form > ${SPACED_ROW}:not(:first-of-type), & ${SPACED_ROW} > ${SPACED_ROW}:not(:first-of-type)`]: { mt: 0 },

    '& .MuiInputLabel-root': { whiteSpace: 'normal' },
    '& .MuiInputLabel-root .MuiTypography-body1': (theme) => ({ fontSize: theme.typography.subtitle1.fontSize, fontWeight: 600, '& b': { fontWeight: 'inherit' } }),
    '& form > .MuiGrid-root:last-child .MuiInputLabel-root .MuiTypography-body1': { fontWeight: 400 }, // the "mandatory" note
    '& .MuiLink-root': { color: 'tracker.link' },
    '& .MuiOutlinedInput-root, & .MuiOutlinedInput-input': { borderRadius: '8px' },
    '& .MuiOutlinedInput-root:not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline': { borderColor: 'tablecolor.border' },
    '& .MuiOutlinedInput-root:not(.Mui-error):not(.Mui-focused):not(.Mui-disabled):hover .MuiOutlinedInput-notchedOutline': { borderColor: 'tracker.link' },
    '& .MuiButton-root': { borderRadius: '8px' },

    [UPLOAD_BOX]: {
        border: 1,
        borderStyle: 'dashed',
        borderColor: 'tracker.link',
        borderRadius: '10px',
        backgroundColor: 'bodycolor.main',
        p: 1,
        '& > .MuiGrid-item + .MuiGrid-item': { justifyContent: 'flex-start', minWidth: 0, px: 2 },
        '& > .MuiGrid-item + .MuiGrid-item:empty::before': { content: '"No file selected"', typography: 'body2' },
    },
    '& input[type="checkbox"]': (theme) => ({ accentColor: theme.palette.tracker.link }),

    '& .MuiTableContainer-root:has(th)': { border: 1, borderColor: 'tablecolor.border', borderRadius: '10px' },
    '& .MuiTableContainer-root .MuiTableCell-root': { border: 0, borderBottom: 1, borderColor: 'tablecolor.border' },
    '& .MuiTableContainer-root .MuiTableRow-root:last-child > td': { borderBottom: 0 },

    // Checklist and undertakings: one selectable row per item
    '& .form-check-list .MuiFormControlLabel-root': {
        display: 'flex',
        alignItems: 'flex-start',
        m: 0,
        px: 1,
        py: 0.5,
        border: 1,
        borderColor: 'tablecolor.border',
        borderRadius: '10px',
        '&:hover': { borderColor: 'tracker.link' },
        '&:has(.Mui-checked)': { borderColor: 'tracker.link', backgroundColor: 'bodycolor.main' },
        '& .MuiCheckbox-root.Mui-checked': { color: 'tracker.link' },
        '& .MuiFormControlLabel-label': { py: 1, minWidth: 0, overflowWrap: 'anywhere' },
    },

    [FOOTER]: {
        flexWrap: 'wrap',
        gap: 1,
        mt: 3,
        ml: 0,
        mb: 1.5,
        pt: 2,
        borderTop: 1,
        borderColor: 'tablecolor.border',
        '& > .MuiButton-root': { minWidth: 120, py: 1, mr: 0 },
        // Back and Preview step aside for the main action
        '& > .MuiButton-root:not(:last-child)': {
            backgroundColor: 'transparent',
            color: 'formcolor.text',
            border: 1,
            borderColor: 'tablecolor.border',
            '&:hover': { backgroundColor: 'bodycolor.main', borderColor: 'tracker.link' },
        },
    },
};

/** Title, time left and progress on top; the current step in its own card below. */
const ApplicationFormLayout = ({ title, steps, activeStep, timers, children }) => {
    const ready = steps.length > 0;

    return (
        <>
            <Paper variant="outlined" sx={{ mb: 2, borderRadius: '8px', borderColor: 'tablecolor.border', backgroundColor: 'formcolor.main', color: 'formcolor.text', overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 3 }, py: 2, backgroundColor: 'tablecolor.main', color: 'tablecolor.text' }}>
                    <AssignmentOutlined aria-hidden sx={{ fontSize: 32 }} />
                    <Typography component="h1" variant="h6" sx={{ flex: '1 1 240px', minWidth: 0, overflowWrap: 'anywhere' }}>{title}</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, '& > .MuiBox-root': { px: 1.5, py: 0.5, border: '1px solid currentColor', borderRadius: '16px', fontVariantNumeric: 'tabular-nums' } }}>
                        {timers}
                    </Box>
                </Box>
                {ready && (
                    <Box sx={{ px: { xs: 2, sm: 3 }, py: 2.5, ...stepperSx }}>
                        <ProgressStepper steps={steps} activeStep={activeStep} />
                    </Box>
                )}
            </Paper>
            <FormWrapper wrapperWidth="100%" headingText={steps[activeStep]}>
                <Box sx={stepContentSx}>{children}</Box>
            </FormWrapper>
        </>
    );
};

export default ApplicationFormLayout;
