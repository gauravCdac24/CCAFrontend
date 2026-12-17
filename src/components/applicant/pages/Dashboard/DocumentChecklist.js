import { useEffect, useState } from 'react';
import { Box, Checkbox, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import DocumentService from '../../../../service/AdminService/DocumentService';
import { CATEGORIES, documentGroups } from './applicationJourney';

const load = (key) => {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

/** Documents to keep ready. Ticks are a personal aid, kept in this browser only. */
const DocumentChecklist = ({ username, category, storageKey = `applicantChecklist:${username}`, getGroups = documentGroups }) => {
    const [checked, setChecked] = useState(() => load(storageKey));
    const [selected, setSelected] = useState('individual');
    const [masterDocuments, setMasterDocuments] = useState([]);

    useEffect(() => {
        DocumentService.getAllAciveDocumentName()
            .then(({ data }) => setMasterDocuments(
                (Array.isArray(data) ? data : [])
                    .map((item) => (item.documentName || '').trim())
                    // 'xys' is a test entry that the application form hides too
                    .filter((name) => name && name.toLowerCase() !== 'xys'),
            ))
            .catch(() => setMasterDocuments([]));
    }, []);

    const groups = getGroups(category || selected, masterDocuments);
    const ids = groups.flatMap(({ items }) => items.map(([id]) => id));
    const readyCount = ids.filter((id) => checked.includes(id)).length;

    const toggle = (id) => {
        const next = checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id];
        setChecked(next);
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
            // Storage unavailable: the ticks last until the page is closed
        }
    };

    return (
        <>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 2 }}>
                <Typography variant="body1">
                    Upload PDF files of up to 5 MB each. Tick the documents you have ready; ticks are saved only in this browser.
                </Typography>
                <Box role="status" sx={{ fontWeight: 700, color: 'tracker.link' }}>{readyCount} of {ids.length} ready</Box>
            </Box>

            {!category && (
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={selected}
                    onChange={(_, value) => value && setSelected(value)}
                    aria-label="Applicant category"
                    sx={{ mb: 2, flexWrap: 'wrap' }}
                >
                    {CATEGORIES.map(([value, label]) => (
                        <ToggleButton key={value} value={value} sx={{ textTransform: 'none', color: 'formcolor.text', '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'primary.main', color: 'primary.text' } }}>
                            {label}
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
            )}

            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
                {groups.map(({ title, when, items }) => (
                    <Box key={title} component="section" sx={{ p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                            <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
                            <Box sx={{ flexShrink: 0, fontSize: '13px', lineHeight: '28px' }}>{when}</Box>
                        </Box>
                        {items.map(([id, name, text, optional]) => (
                            <Box component="label" key={id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 0.75, cursor: 'pointer' }}>
                                <Checkbox size="small" checked={checked.includes(id)} onChange={() => toggle(id)} sx={{ p: 0.25 }} />
                                <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                                    <Box sx={{ fontWeight: 600 }}>
                                        {name}{' '}
                                        <Box component="span" sx={{ fontWeight: 400, color: optional ? 'inherit' : 'error.main' }}>({optional ? 'Optional' : 'Required'})</Box>
                                    </Box>
                                    <Box sx={{ fontSize: '13px' }}>{text}</Box>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                ))}
            </Box>
        </>
    );
};

export default DocumentChecklist;
