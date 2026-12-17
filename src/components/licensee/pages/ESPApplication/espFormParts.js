import { Box, Button, FormHelperText, styled, Typography } from '@mui/material';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
import pickPdfFile from '../../../global/util/pickPdfFile';

const HiddenInput = styled('input')({
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0,0,0,0)',
    border: 0,
});

export const outlinedButton = {
    textTransform: 'none',
    color: 'tracker.link',
    borderColor: 'tracker.link',
    '&:hover': { color: 'tracker.link', borderColor: 'tracker.link', backgroundColor: 'formcolor.main' },
};

/** One numbered part of a step. */
export const Section = ({ title, titleId, hint, required, error, action, children }) => (
    <Box component="section" aria-labelledby={titleId} sx={{ '& + section': { mt: 3, pt: 3, borderTop: 1, borderColor: 'tablecolor.border' } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
            <Box sx={{ minWidth: 0 }}>
                <Typography component="h3" variant="body1" id={titleId} sx={{ pl: 1.25, borderLeft: 4, borderLeftColor: 'tracker.link', fontWeight: 700, lineHeight: 1.4 }}>
                    {title}{required && <span className="req-asterisk">*</span>}
                </Typography>
                {hint && <Box sx={{ mt: 0.5, fontSize: '13px' }}>{hint}</Box>}
            </Box>
            {action}
        </Box>
        {children}
        {error && <FormHelperText error role="alert" sx={{ mx: 0, mt: 1 }}>{error}</FormHelperText>}
    </Box>
);

/** Selectable cards for radio buttons or checkboxes (styled by form-check-list in ApplicationFormLayout). */
export const optionGrid = {
    display: 'grid',
    gap: 1.5,
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
};

/** PDF upload. `onChange` gets only a PDF of at most 5 MB; `children` are extra actions on the file. */
export const UploadField = ({ label, file, fileName, inputKey, disabled, error, onChange, children }) => {
    const handleChange = (event) => {
        const picked = pickPdfFile(event);
        if (picked) {
            onChange(picked);
        }
    };

    return (
        <>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, p: 1.5, border: 1, borderStyle: 'dashed', borderColor: error ? 'error.main' : 'tracker.link', borderRadius: '10px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}>
                <PictureAsPdfOutlined aria-hidden sx={{ fontSize: 32, color: 'tracker.link' }} />
                <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
                    <Box sx={{ fontSize: '14px', fontWeight: fileName ? 600 : 400, overflowWrap: 'anywhere' }}>{fileName || 'No file selected'}</Box>
                    <Box sx={{ mt: 0.25, fontSize: '12px' }}>{file?.size ? `${Math.ceil(file.size / 1024)} KB` : 'Only PDF, max 5 MB'}</Box>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {children}
                    <Button component="label" variant="contained" disabled={disabled} startIcon={<CloudUploadOutlined />} sx={{ textTransform: 'none' }}>
                        {fileName ? 'Replace File' : 'Upload File'}
                        <HiddenInput key={inputKey} type="file" accept=".pdf,application/pdf" aria-label={label} disabled={disabled} onChange={handleChange} />
                    </Button>
                </Box>
            </Box>
            {error && <FormHelperText error role="alert" sx={{ mx: 0 }}>{error}</FormHelperText>}
        </>
    );
};

/** Back (not on the first step) and Save & Next; ApplicationFormLayout styles the row. */
export const StepFooter = ({ onBack }) => (
    <Box sx={{ display: 'flex', justifyContent: onBack ? 'space-between' : 'flex-end' }}>
        {onBack && <Button type="button" variant="contained" onClick={onBack}>Back</Button>}
        <Button type="submit" variant="contained" color="primary">Save &amp; Next</Button>
    </Box>
);
