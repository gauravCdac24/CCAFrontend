import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import DataGridCustomToolbar from "./CustomToolbar/DataGridCustomToolbar";
import DataGridCustomFooter from "./CustomToolbar/DataGridCustomFooter";

// Below `md` the sidebar is hidden and tables may scroll sideways.
const MOBILE = (theme) => theme.breakpoints.down('md');
const DEFAULT_WIDTH = 150;
const MAX_SHARE = 300;
// Room kept for the vertical scrollbar and borders when fitting columns.
const FIT_MARGIN = 20;

/** Approximate min width so header titles are not truncated. */
const estimateHeaderMinWidth = (headerName = "") =>
    Math.max(80, Math.ceil(String(headerName).length * 8.5) + 48);

/** Width of the longest word in the header; the rest of the title wraps below it. */
const longestWordWidth = (headerName = "") =>
    Math.max(...String(headerName).split(/\s+/).map((word) => word.length)) * 8 + 22;

/** Mobile: columns keep a readable width and grow if there is room; the table may scroll. */
const scrollingColumns = (columns) =>
    columns.map(({ width, ...col }) => {
        const baseMinWidth = col.minWidth ?? width ?? estimateHeaderMinWidth(col.headerName);
        return {
            ...col,
            flex: col.flex ?? 1,
            // Action columns hold text buttons, which need more room than icons.
            minWidth: col.field === 'action' ? Math.max(baseMinWidth, 180) : baseMinWidth,
        };
    });

/**
 * Larger screens: columns share the table width in proportion to the width the page asked for,
 * and shrink as far as needed so that the table never scrolls sideways.
 */
const fittedColumns = (columns, tableWidth) => {
    const minWidths = columns.map((col) =>
        Math.max(longestWordWidth(col.headerName), col.field === 'action' ? 100 : 56));
    const total = minWidths.reduce((sum, width) => sum + width, 0);
    const scale = tableWidth ? Math.min(1, (tableWidth - FIT_MARGIN) / total) : 1;

    return columns.map(({ width, ...col }, index) => {
        const requested = Math.max(width ?? 0, col.minWidth ?? 0) || DEFAULT_WIDTH;
        const share = Math.min(Math.max(requested, col.flex ? col.flex * DEFAULT_WIDTH : 0), MAX_SHARE);
        return {
            ...col,
            flex: share,
            minWidth: Math.floor(minWidths[index] * scale),
        };
    });
};

const CustomTable = ({columns, rows, hideColumnsForExport, pageSizeOptions, hidePagination=false, hideToolbar=false, customTitle='', loading=false}) =>{
    const isMobile = useMediaQuery(MOBILE);
    const isDense = !isMobile && (columns?.length ?? 0) >= 10;
    const containerRef = useRef(null);
    const [tableWidth, setTableWidth] = useState(0);

    useLayoutEffect(() => {
        const measure = () => setTableWidth(containerRef.current?.clientWidth ?? 0);
        const observer = new ResizeObserver(measure);
        observer.observe(containerRef.current);
        measure();
        return () => observer.disconnect();
    }, []);

    const normalizedColumns = useMemo(
        () => (isMobile ? scrollingColumns(columns ?? []) : fittedColumns(columns ?? [], tableWidth)),
        [columns, isMobile, tableWidth]
    );
    const tableRows = Array.isArray(rows) ? rows : [];

    return(
        // The layouts stretch `page-table` down to the footer; the height here applies anywhere else.
        <Box
            ref={containerRef}
            className="page-table"
            sx={{
                position: 'relative',
                width: '100%',
                height: '60vh',
                minHeight: 400,
            }}
        >
            <DataGrid
                loading={loading}
                rows={tableRows}
                columns={normalizedColumns}
                initialState={{
                    pagination: {
                        paginationModel: { page: 0, pageSize: 10 },
                    },
                }}
                pageSizeOptions={hidePagination ? [10] : pageSizeOptions}
                slots={{
                    toolbar: hideToolbar ? undefined : DataGridCustomToolbar,
                    footer: DataGridCustomFooter,
                }}
                slotProps={{
                    footer: {
                        columns: normalizedColumns,
                        rows: tableRows,
                        hideColumnsForExport,
                        customTitle,
                        showControls: !hideToolbar,
                    },
                    loadingOverlay: {
                        variant: 'circular-progress',
                        noRowsVariant: 'skeleton',
                    },
                }}
                disableColumnMenu
                getRowHeight={() => 'auto'}
                sx={{
                    position: 'absolute',
                    inset: 0,
                    ...(isDense && { '& .MuiDataGrid-cell:not(.MuiDataGrid-cellEmpty), & .MuiDataGrid-columnHeader': { px: '6px' } }),
                    // Long values wrap instead of being cut off; density sets the spacing.
                    '& .MuiDataGrid-cell': {
                        display: 'flex',
                        alignItems: 'center',
                        minHeight: 52,
                        py: 1,
                        lineHeight: 1.45,
                        whiteSpace: 'normal',
                        overflowWrap: 'anywhere',
                    },
                    '& .MuiDataGrid-cell[data-field="action"]': { flexWrap: 'wrap', alignContent: 'center' },
                    '&.MuiDataGrid-root--densityCompact .MuiDataGrid-cell': { minHeight: 36, py: 0.25 },
                    '&.MuiDataGrid-root--densityComfortable .MuiDataGrid-cell': { minHeight: 68, py: 1.75 },
                    '& .MuiDataGrid-columnHeaderTitle': {
                        fontWeight: 600,
                        whiteSpace: 'normal',
                        overflowWrap: 'anywhere',
                        lineHeight: 1.3,
                    },
                }}
            />
        </Box>
    );
};

export default CustomTable;
