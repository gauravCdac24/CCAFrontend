import { createContext } from 'react';

/**
 * Receives the empty area beside a table's search box, so the layout can show the breadcrumb
 * and page buttons there instead of on a row of their own. `null` outside the main layout.
 */
export const TableHeaderSlotContext = createContext(null);

/** True when the page shows nothing above the table, so the breadcrumb still comes first on it. */
export const isFirstOnPage = (node) => {
    const page = node.closest('#main-content');
    if (!page) {
        return false;
    }
    for (let element = node.closest('.page-table'); element && element !== page; element = element.parentElement) {
        let previous = element.previousElementSibling;
        while (previous) {
            if (!previous.hasAttribute('data-page-header') && previous.offsetHeight > 0) {
                return false;
            }
            previous = previous.previousElementSibling;
        }
    }
    return true;
};
