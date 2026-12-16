import {
  GridFooterContainer,
  GridPagination,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
  GridToolbarDensitySelector,
} from "@mui/x-data-grid";
import { Box } from "@mui/material";
import CustomToolbarExport from "./CustomToolbarExport";

/** Bottom bar: table controls on the left, paging on the right. Wraps on small screens. */
export default function DataGridCustomFooter({ columns = [], rows = [], hideColumnsForExport = [], customTitle = '', showControls = true }) {
  return (
    <GridFooterContainer sx={{ flexShrink: 0, flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'space-between' }, px: 1 }}>
      {showControls && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
          <GridToolbarColumnsButton />
          <GridToolbarFilterButton />
          <GridToolbarDensitySelector />
          <CustomToolbarExport columns={columns} rows={rows} hideColumnsForExport={hideColumnsForExport} customTitle={customTitle} />
        </Box>
      )}
      <Box sx={{ ml: { md: 'auto' }, maxWidth: '100%', '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'center', px: 0 } }}>
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );
}
