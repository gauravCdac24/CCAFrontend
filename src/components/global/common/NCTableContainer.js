import { useEffect, useRef, useState } from "react";
import { Box, Slider, TableContainer } from "@mui/material";

// Widths of the seven columns every NC / audit control table starts with:
// Control No., Control, Audit Checks, Control Type, References, Compliance, Document
const LEADING_WIDTHS = [70, 140, 160, 86, 96, 96, 110];
const MIDDLE_WIDTH = 110;
const ACTION_WIDTH = 100;

/**
 * Wraps an NC / audit control table so that it fits the page.
 * Columns share the available width and long file names wrap. From `lg` up the table always
 * fits; on smaller screens it keeps a minimum width and scrolls inside a box no taller than the screen, so the
 * horizontal scrollbar and the header row stay in view. Browsers that hide scrollbars until you
 * scroll (Firefox on Linux, macOS) get a visible slider under the table instead.
 *
 * `columns` is the number of columns in the header row; the last one is always Action.
 */
const NCTableContainer = ({ columns, children }) => {
  const containerRef = useRef(null);
  const [scrollRange, setScrollRange] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }
    const measure = () => {
      const range = container.scrollWidth - container.clientWidth;
      const scrollbarHidden = container.offsetHeight === container.clientHeight;
      setScrollRange(range > 0 && scrollbarHidden ? range : 0);
      setScrollLeft(container.scrollLeft);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    measure();
    return () => observer.disconnect();
  }, [columns]);

  const handleSlide = (event, value) => {
    containerRef.current.scrollLeft = value;
    setScrollLeft(value);
  };

  const middleCount = Math.max(columns - LEADING_WIDTHS.length - 1, 0);
  const minTableWidth =
    LEADING_WIDTHS.reduce((total, width) => total + width, 0) + middleCount * MIDDLE_WIDTH + ACTION_WIDTH;

  // Percentages let the fixed layout shrink below minTableWidth on large screens.
  const share = (width) => `${(width / minTableWidth) * 100}%`;
  const columnWidths = {};
  LEADING_WIDTHS.forEach((width, index) => {
    columnWidths[`& thead th:nth-of-type(${index + 1})`] = { width: share(width) };
  });

  return (
    <Box sx={{ containerType: "inline-size", mt: "10px" }}>
      <TableContainer
        ref={containerRef}
        onScroll={(event) => setScrollLeft(event.currentTarget.scrollLeft)}
        sx={(theme) => ({
          "& table": { tableLayout: "fixed", width: "100%", minWidth: { xs: minTableWidth, lg: 0 } },
          "& thead th": { width: share(MIDDLE_WIDTH) },
          ...columnWidths,
          "& thead th:last-of-type": { width: share(ACTION_WIDTH) },
          "& .MuiTableCell-root": { px: { xs: 1, lg: 0.75 }, py: 1, overflowWrap: "anywhere" },
          "& .MuiTableCell-body": { verticalAlign: "top" },
          "& .MuiTableCell-body p:first-of-type": { mt: 0 },
          "& .MuiTableCell-body .MuiInputBase-input, & .MuiFormControlLabel-label": { fontSize: "inherit" },
          "& .MuiTableCell-body .MuiFormControlLabel-root, & .MuiTableCell-body .MuiInputBase-root": { fontSize: "inherit" },
          "& .MuiTableCell-body .MuiTextField-root": { minWidth: 0 },
          "& .MuiTableCell-body .MuiInputBase-root": { width: "100% !important" },
          "& .MuiTableCell-body .MuiTypography-root": { minWidth: 0 },
          "& .MuiTableCell-body .MuiButton-root": { minWidth: 0, maxWidth: "100%", px: 1, fontSize: { lg: "inherit" } },
          "& .MuiTableCell-body .MuiButton-text": { px: 0, textAlign: "left" },
          "& .MuiTableCell-body .MuiFormControlLabel-root": { mr: 0 },
          // The column is too narrow for the browser's own file label; pages show the chosen name below
          "& input[type='file']": { maxWidth: "100%", color: "transparent" },
          "& input[type='file']::file-selector-button": { color: "ButtonText" },
          [theme.breakpoints.down("lg")]: {
            [`@container (max-width: ${minTableWidth - 1}px)`]: {
              // Leaves room for the site header, footer and slider
              maxHeight: "max(300px, calc(100vh - 300px))",
              "& thead th": {
                position: "sticky",
                top: 0,
                zIndex: 2,
                backgroundColor: "tablecolor.main",
              },
            },
          },
        })}
      >
        {children}
      </TableContainer>
      {scrollRange > 0 ? (
        <Slider
          size="small"
          aria-label="Scroll table left or right"
          min={0}
          max={scrollRange}
          value={Math.min(scrollLeft, scrollRange)}
          onChange={handleSlide}
          track={false}
          sx={{
            display: "block",
            mx: "40px",
            width: "calc(100% - 80px)",
            "& .MuiSlider-rail": { height: 8, opacity: 0.25 },
            "& .MuiSlider-thumb": { width: 80, height: 8, borderRadius: "4px" },
          }}
        />
      ) : null}
    </Box>
  );
};

export default NCTableContainer;
