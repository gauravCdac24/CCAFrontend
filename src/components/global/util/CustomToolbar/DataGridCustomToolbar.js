import { useCallback, useContext } from "react";
import { Box } from "@mui/material";
import { GridToolbarContainer, GridToolbarQuickFilter } from "@mui/x-data-grid";
import { TableHeaderSlotContext, isFirstOnPage } from "../../../../layout/MainLayout/TableHeaderSlot";

/** Breadcrumb (put there by the layout) and search box above the table. Column, filter and export controls are in DataGridCustomFooter. */
export default function DataGridCustomToolbar() {
  const setSlot = useContext(TableHeaderSlotContext);
  const slotRef = useCallback((node) => {
    setSlot?.(node && isFirstOnPage(node) ? node : null);
  }, [setSlot]);

  return (
    <GridToolbarContainer sx={{ justifyContent: 'flex-end', p: 1.25, gap: 1.5 }}>
      <Box ref={slotRef} sx={{ display: 'flex', flex: { xs: '1 1 100%', sm: '1 1 0' }, minWidth: 0, '&:empty': { display: 'none' } }} />
      <GridToolbarQuickFilter
        variant="outlined"
        size="small"
        sx={{ width: { xs: '100%', sm: 260 }, pb: 0, '& .MuiOutlinedInput-root': { pl: 1.25 } }}
      />
    </GridToolbarContainer>
  );
}
