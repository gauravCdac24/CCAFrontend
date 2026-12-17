import { forwardRef } from 'react';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import ActionButton from './ActionButton';

const fileNameSx = { textAlign: 'left', overflowWrap: 'anywhere' };

/**
 * Small button that downloads a document. `children` is the label, "Download" when left out.
 * Pass `fileName` to show the name of the file as the label; nothing is shown while there is no file.
 */
const DownloadButton = forwardRef(({ children = 'Download', sx, ...props }, ref) => {
    const showsFileName = 'fileName' in props;
    const { fileName, ...buttonProps } = props;
    if (showsFileName && !fileName) {
        return null;
    }

    return (
        <ActionButton
            ref={ref}
            type="button"
            label={showsFileName ? fileName : children}
            startIcon={<DownloadOutlined />}
            sx={{ ...(showsFileName ? fileNameSx : { whiteSpace: 'nowrap' }), ...sx }}
            {...buttonProps}
        />
    );
});

DownloadButton.displayName = 'DownloadButton';

export default DownloadButton;
