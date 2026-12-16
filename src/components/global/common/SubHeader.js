import { Box } from '@mui/material';
import { createPortal } from 'react-dom';
import Tracker from './Tracker';

/**
 * Breadcrumb on the left, the page's action buttons on the right.
 * Shown beside the table's search box when the page offers that space as `tableSlot`.
 */
const SubHeader = ({ tracker, actionsRef, tableSlot }) => {
    const header = (
        <Box data-page-header sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, ...(tableSlot ? { flex: '1 1 auto', minWidth: 0 } : { mb: 2 }) }}>
            <Box component="nav" aria-label="Breadcrumb" sx={{ minWidth: 0, overflowWrap: 'anywhere', color: 'tracker.text' }}>
                {tracker && <Tracker trackerpath={tracker.trackerPaths || []} />}
            </Box>
            <Box ref={actionsRef} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, ml: 'auto', '&:empty': { display: 'none' } }} />
        </Box>
    );
    return tableSlot ? createPortal(header, tableSlot) : header;
};

export default SubHeader;
