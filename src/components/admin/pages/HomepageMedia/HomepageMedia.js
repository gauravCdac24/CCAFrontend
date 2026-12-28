import { useCallback, useEffect, useState } from 'react';
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Switch, TextField, Tooltip, Typography,
} from '@mui/material';
import { Add, Close, Delete, Edit } from '@mui/icons-material';
import PageActions from '../../../../layout/MainLayout/PageActions';
import CustomTable from '../../../global/util/CustomTable';
import LoaderProgress from '../../../global/common/LoaderProgress';
import RequiredLabel from '../../../global/util/RequiredLabel';
import showAlert from '../../../global/common/MessageBox/AlertService';
import HomepageMediaService, { homepageImageUrl } from '../../../../service/AdminService/HomepageMediaService';

const TYPES = [
    { value: 'BANNER', label: 'Carousel Banners', one: 'Carousel Banner', hint: 'Wide image, about 1366 × 360 pixels (it fills the whole carousel slide).' },
];
const MAX_MB = 2;
const ACCEPT = 'image/jpeg,image/png,image/webp';

const emptyForm = (mediaType) => ({ mediaId: null, mediaType, title: '', caption: '', linkUrl: '', displayOrder: '1', file: null, fileName: '' });

const message = (title, content) => showAlert({ messageTitle: title, messageContent: content, confirmText: 'Ok' });
const errorText = (err) => (typeof err?.response?.data === 'string' && err.response.data.length < 300 ? err.response.data : 'The server is busy. Please try again later.');

/** Add or edit one banner / gallery photo. */
const MediaForm = ({ open, initial, onClose, onSaved }) => {
    const [form, setForm] = useState(initial);
    const [errors, setErrors] = useState({});
    const [preview, setPreview] = useState('');
    const [saving, setSaving] = useState(false);
    const type = TYPES.find((t) => t.value === form.mediaType) || TYPES[0];

    useEffect(() => { setForm(initial); setErrors({}); }, [initial]);
    useEffect(() => {
        if (form.file) {
            const url = URL.createObjectURL(form.file);
            setPreview(url);
            return () => URL.revokeObjectURL(url);
        }
        setPreview(form.fileName ? homepageImageUrl(form.fileName) : '');
        return undefined;
    }, [form.file, form.fileName]);

    const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

    const pickFile = (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (!ACCEPT.split(',').includes(file.type)) { setErrors((x) => ({ ...x, file: 'Only JPG, PNG or WEBP images are allowed.' })); return; }
        if (file.size > MAX_MB * 1024 * 1024) { setErrors((x) => ({ ...x, file: `Image size cannot exceed ${MAX_MB} MB.` })); return; }
        setErrors((x) => ({ ...x, file: '' }));
        setForm((f) => ({ ...f, file }));
    };

    const validate = () => {
        const e = {};
        if (!form.title.trim()) e.title = 'Please enter the title.';
        else if (form.title.length > 150) e.title = 'Title cannot exceed 150 characters.';
        if (form.caption.length > 300) e.caption = 'Caption cannot exceed 300 characters.';
        if (form.linkUrl.trim() && !/^(https?:\/\/\S+|\/\S*)$/.test(form.linkUrl.trim())) e.linkUrl = 'Link must start with http://, https:// or /.';
        const order = Number(form.displayOrder);
        if (!Number.isInteger(order) || order < 1 || order > 999) e.displayOrder = 'Enter a number from 1 to 999.';
        if (!form.mediaId && !form.file) e.file = 'Please choose an image.';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const save = () => {
        if (!validate()) return;
        const body = new FormData();
        if (form.mediaId) body.append('mediaId', form.mediaId);
        body.append('mediaType', form.mediaType);
        body.append('title', form.title.trim());
        body.append('caption', form.caption.trim());
        body.append('linkUrl', form.linkUrl.trim());
        body.append('displayOrder', String(Number(form.displayOrder)));
        if (form.file) body.append('file', form.file);
        setSaving(true);
        (form.mediaId ? HomepageMediaService.update(body) : HomepageMediaService.add(body))
            .then(({ data }) => { onSaved(typeof data === 'string' ? data : 'Saved successfully.'); })
            .catch((err) => message('Homepage Banners', errorText(err)))
            .finally(() => setSaving(false));
    };

    return (
        <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="media-form-title">
            <DialogTitle id="media-form-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                {form.mediaId ? 'Edit' : 'Add'} {type.one}
                <IconButton aria-label="Close" onClick={onClose} disabled={saving}><Close /></IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <LoaderProgress open={saving} />

                <Box><RequiredLabel htmlFor="hm-title">Title</RequiredLabel></Box>
                <TextField id="hm-title" fullWidth size="small" margin="dense" value={form.title} onChange={set('title')} inputProps={{ maxLength: 150 }}
                    error={!!errors.title} helperText={errors.title || (form.mediaType === 'BANNER' ? 'Read out to screen-reader users; not printed on the banner.' : 'Used as the image description.')} />

                <Box component="label" htmlFor="hm-caption" sx={{ display: 'block', mt: 1.5 }}>Caption</Box>
                <TextField id="hm-caption" fullWidth size="small" margin="dense" multiline minRows={2} value={form.caption} onChange={set('caption')} inputProps={{ maxLength: 300 }}
                    error={!!errors.caption} helperText={errors.caption || 'Optional. Shown along the bottom of the banner.'} />

                {form.mediaType === 'BANNER' && (
                    <>
                        <Box component="label" htmlFor="hm-link" sx={{ display: 'block', mt: 1.5 }}>Link when clicked</Box>
                        <TextField id="hm-link" fullWidth size="small" margin="dense" placeholder="https://… or /services" value={form.linkUrl} onChange={set('linkUrl')} inputProps={{ maxLength: 300 }}
                            error={!!errors.linkUrl} helperText={errors.linkUrl || 'Optional. Outside links open in a new tab.'} />
                    </>
                )}

                <Box sx={{ mt: 1.5 }}><RequiredLabel htmlFor="hm-order">Display order</RequiredLabel></Box>
                <TextField id="hm-order" size="small" margin="dense" type="number" value={form.displayOrder} onChange={set('displayOrder')} inputProps={{ min: 1, max: 999 }}
                    error={!!errors.displayOrder} helperText={errors.displayOrder || 'Lower numbers come first.'} sx={{ width: 200 }} />

                <Box sx={{ mt: 1.5 }}><RequiredLabel htmlFor="hm-file">Image</RequiredLabel></Box>
                <Typography variant="inherit" sx={{ fontSize: '13px', color: 'text.secondary', mb: 1 }}>
                    JPG, PNG or WEBP, up to {MAX_MB} MB. {type.hint}
                </Typography>
                <Button component="label" variant="outlined" size="small">
                    {form.file || form.fileName ? 'Change image' : 'Choose image'}
                    <input id="hm-file" hidden type="file" accept={ACCEPT} onChange={pickFile} />
                </Button>
                {form.file && <Box component="span" sx={{ ml: 1.5, fontSize: '13px' }}>{form.file.name}</Box>}
                {errors.file && <Typography variant="inherit" role="alert" sx={{ mt: 0.75, fontSize: '13px', color: 'error.main' }}>{errors.file}</Typography>}
                {preview && (
                    <Box component="img" src={preview} alt="Preview" sx={{ display: 'block', mt: 1.5, width: '100%', maxHeight: 220, objectFit: 'contain', backgroundColor: '#f3f1f1', borderRadius: '4px' }} />
                )}
            </DialogContent>
            <DialogActions>
                <Button variant="outlined" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" onClick={save} disabled={saving}>{form.mediaId ? 'Update' : 'Save'}</Button>
            </DialogActions>
        </Dialog>
    );
};

/** Admin master for the homepage carousel banners and gallery photos. */
const HomepageMedia = () => {
        const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const type = TYPES[0];

    const load = useCallback(() => {
        setLoading(true);
        HomepageMediaService.getAll()
            .then(({ data }) => setItems(Array.isArray(data) ? data : []))
            .catch((err) => message('Homepage Banners', errorText(err)))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { load(); }, [load]);

    const toggle = (row) => {
        const status = row.status === 'Active' ? 'Inactive' : 'Active';
        HomepageMediaService.changeStatus(row.mediaId, status)
            .then(load)
            .catch((err) => message('Change status', errorText(err)));
    };

    const confirmDelete = (row) => showAlert({
        messageTitle: 'Delete?',
        messageContent: `Delete "${row.title}"? Its image is removed from the homepage and the server.`,
        confirmText: 'Yes, delete',
        closeText: 'No',
        onConfirm: () => HomepageMediaService.remove(row.mediaId)
            .then(load)
            .catch((err) => message('Delete', errorText(err))),
    });

    const rows = items.filter((i) => i.mediaType === type.value).map((i, index) => ({ ...i, id: i.mediaId, sno: index + 1 }));

    const columns = [
        { field: 'sno', headerName: 'S. No.', width: 70, flex: 0.3 },
        {
            field: 'fileName', headerName: 'Image', width: 170, sortable: false,
            renderCell: ({ row }) => (
                <Box component="img" src={homepageImageUrl(row.fileName)} alt="" loading="lazy"
                    sx={{ width: 140, height: type.value === 'BANNER' ? 40 : 90, objectFit: 'cover', borderRadius: '4px', backgroundColor: '#f3f1f1' }} />
            ),
        },
        { field: 'title', headerName: 'Title', width: 200, flex: 1.2 },
        { field: 'caption', headerName: type.value === 'BANNER' ? 'Caption / Link' : 'Caption', width: 220, flex: 1.5,
            valueGetter: (value, row) => [row.caption, row.linkUrl].filter(Boolean).join(' • ') || '-' },
        { field: 'displayOrder', headerName: 'Order', width: 80, flex: 0.4 },
        {
            field: 'status', headerName: 'Status', width: 120,
            renderCell: ({ row }) => (
                <Tooltip title={row.status === 'Active' ? 'Shown on the homepage. Click to hide.' : 'Hidden. Click to show on the homepage.'}>
                    <Switch checked={row.status === 'Active'} onChange={() => toggle(row)} inputProps={{ 'aria-label': `${row.title}: shown on homepage` }} />
                </Tooltip>
            ),
        },
        {
            field: 'action', headerName: 'Action', width: 110, sortable: false,
            renderCell: ({ row }) => (
                <>
                    <Tooltip title="Edit"><IconButton aria-label={`Edit ${row.title}`} onClick={() => setEditing({ ...emptyForm(row.mediaType), ...row, caption: row.caption || '', linkUrl: row.linkUrl || '', displayOrder: String(row.displayOrder), file: null })}><Edit /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton aria-label={`Delete ${row.title}`} onClick={() => confirmDelete(row)}><Delete /></IconButton></Tooltip>
                </>
            ),
        },
    ];

    const nextOrder = rows.reduce((m, r) => Math.max(m, r.displayOrder || 0), 0) + 1;

    return (
        <Box>
            <PageActions>
                <Button variant="contained" startIcon={<Add />} onClick={() => setEditing({ ...emptyForm(type.value), displayOrder: String(nextOrder) })}>
                    Add {type.one}
                </Button>
            </PageActions>

            <Typography variant="inherit" sx={{ mb: 1.5, fontSize: '14px' }}>
                Only items switched on are shown on the homepage, in display order. When none are on, the homepage shows its built-in {type.value === 'BANNER' ? 'banners' : 'photos'}.
            </Typography>

            <CustomTable customTitle={`Homepage ${type.label}`} columns={columns} rows={rows} loading={loading} hideColumnsForExport={['fileName', 'status', 'action']} pageSizeOptions={[10, 25, 50]} />

            {editing && (
                <MediaForm
                    open
                    initial={editing}
                    onClose={() => setEditing(null)}
                    onSaved={(text) => { setEditing(null); load(); message('Homepage Banners', text); }}
                />
            )}
        </Box>
    );
};

export default HomepageMedia;
