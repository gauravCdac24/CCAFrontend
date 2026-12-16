import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';

/**
 * DOM node, beside the breadcrumb, that receives the current page's buttons.
 * `null` while the layout mounts; `undefined` outside the layout (e.g. in an alert popup).
 */
export const PageActionsContext = createContext(undefined);

/** Wrap a page's top-level buttons (Add, Back, ...) to show them on the breadcrumb row. */
const PageActions = ({ children }) => {
    const slot = useContext(PageActionsContext);
    if (slot === undefined) {
        return <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1, mb: 2 }}>{children}</Box>;
    }
    return slot ? createPortal(children, slot) : null;
};

export default PageActions;
